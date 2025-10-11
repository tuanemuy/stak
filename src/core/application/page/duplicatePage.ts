import { err, ok, type Result } from "neverthrow";
import {
  createPage as createPageEntity,
  createPageVersion,
  type Page,
} from "@/core/domain/page/entity";
import type {
  PageId,
  PageName,
  PagePath,
} from "@/core/domain/page/valueObject";
import {
  createPageName,
  createPageOrder,
  createPagePath,
  createVersionNumber,
} from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type DuplicatePageInput = {
  pageId: PageId;
  userId: UserId;
  newName?: PageName;
  newPath?: PagePath;
};

export type DuplicatePageOutput = Page;

export async function duplicatePage(
  context: Context,
  input: DuplicatePageInput,
): Promise<
  Result<
    DuplicatePageOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  const pageResult = await context.pageRepository.findById(input.pageId);
  if (pageResult.isErr()) {
    return err(pageResult.error);
  }

  const originalPage = pageResult.value;
  if (!originalPage) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Page not found"),
    );
  }

  // Check project ownership
  const projectResult = await context.projectRepository.findById(
    originalPage.projectId,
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
        "You don't have permission to duplicate this page",
      ),
    );
  }

  // Generate default name and path if not provided
  const newName =
    input.newName ?? createPageName(`${originalPage.name} (Copy)`);
  const newPath = input.newPath ?? createPagePath(`${originalPage.path}-copy`);

  // Check if project is archived
  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot duplicate page in archived project",
      ),
    );
  }

  // Check path uniqueness
  const pathUniqueResult = await context.pageRepository.isPathUnique(
    originalPage.projectId,
    newPath,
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

  // Get max order for the project
  const maxOrderResult = await context.pageRepository.getMaxOrder(
    originalPage.projectId,
  );
  if (maxOrderResult.isErr()) {
    return err(maxOrderResult.error);
  }

  const newPageResult = createPageEntity({
    projectId: originalPage.projectId,
    name: newName,
    path: newPath,
    parentPageId: null,
    order: createPageOrder(maxOrderResult.value + 1),
  });

  if (newPageResult.isErr()) {
    return err(newPageResult.error);
  }

  const { data: newPage, events } = newPageResult.value;

  const duplicatedPage: Page = {
    ...newPage,
    content: originalPage.content,
    title: originalPage.title,
    description: originalPage.description,
    thumbnail: originalPage.thumbnail,
  };

  try {
    const savedPage = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.pageRepository.save(duplicatedPage);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // Save initial version
      const initialVersionResult = createPageVersion({
        pageId: duplicatedPage.id,
        versionNumber: createVersionNumber(1),
        content: duplicatedPage.content,
        metadata: {
          saveType: "manual",
          description: "Initial version (duplicated)",
        },
      });

      if (initialVersionResult.isErr()) {
        throw initialVersionResult.error;
      }

      const saveVersionResult = await txContext.pageVersionRepository.save(
        initialVersionResult.value,
      );
      if (saveVersionResult.isErr()) {
        throw saveVersionResult.error;
      }

      // Outboxパターン: イベントをトランザクション内で保存
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }

      return saveResult.value;
    });

    return ok(savedPage);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to duplicate page",
        error,
      ),
    );
  }
}
