import { err, ok, type Result } from "neverthrow";
import {
  type Page,
  updatePageMetadata as updateMetadata,
} from "@/core/domain/page/entity";
import type {
  PageDescription,
  PageId,
  PageName,
  PagePath,
  PageTitle,
} from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdatePageMetadataInput = {
  pageId: PageId;
  userId: UserId;
  name?: PageName;
  path?: PagePath;
  parentPageId?: PageId | null;
  title?: PageTitle | null;
  description?: PageDescription | null;
};

export type UpdatePageMetadataOutput = Page;

export async function updatePageMetadata(
  context: Context,
  input: UpdatePageMetadataInput,
): Promise<
  Result<
    UpdatePageMetadataOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  const pageResult = await context.pageRepository.findById(input.pageId);
  if (pageResult.isErr()) {
    return err(pageResult.error);
  }

  const page = pageResult.value;
  if (!page) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Page not found"),
    );
  }

  // Check project ownership
  const projectResult = await context.projectRepository.findById(
    page.projectId,
  );
  if (projectResult.isErr()) {
    return err(projectResult.error);
  }

  const project = projectResult.value;
  if (!project) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Project not found"),
    );
  }

  if (project.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to update this page",
      ),
    );
  }

  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot update page in archived project",
      ),
    );
  }

  // Check path uniqueness if path is being changed
  if (input.path && input.path !== page.path) {
    const pathUniqueResult = await context.pageRepository.isPathUnique(
      page.projectId,
      input.path,
      input.pageId,
    );
    if (pathUniqueResult.isErr()) {
      return err(pathUniqueResult.error);
    }
    if (!pathUniqueResult.value) {
      return err(
        new ApplicationError(
          ApplicationErrorCode.CONFLICT,
          "Page path already exists in this project",
        ),
      );
    }
  }

  // Check circular reference if parent page is being changed
  if (input.parentPageId !== undefined && input.parentPageId !== null) {
    // Check if parent page is the same as the page itself
    if (input.parentPageId === input.pageId) {
      return err(
        new ApplicationError(
          ApplicationErrorCode.INVALID_INPUT,
          "Page cannot be its own parent",
        ),
      );
    }

    const circularResult = await context.pageRepository.hasCircularReference(
      input.pageId,
      input.parentPageId,
    );
    if (circularResult.isErr()) {
      return err(circularResult.error);
    }
    if (circularResult.value) {
      return err(
        new ApplicationError(
          ApplicationErrorCode.INVALID_STATE,
          "Circular reference detected",
        ),
      );
    }
  }

  const updateResult = updateMetadata(page, {
    name: input.name,
    path: input.path,
    parentPageId: input.parentPageId,
    title: input.title,
    description: input.description,
  });
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedPage } = updateResult.value;

  try {
    const savedPage = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.pageRepository.save(updatedPage);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      return saveResult.value;
    });

    return ok(savedPage);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to update page metadata",
        error,
      ),
    );
  }
}
