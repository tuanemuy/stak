import { err, ok, type Result } from "neverthrow";
import {
  type Page,
  updatePageOrder as updateOrder,
} from "@/core/domain/page/entity";
import type { PageId, PageOrder } from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdatePageOrderInput = {
  pageId: PageId;
  userId: UserId;
  newOrder: PageOrder;
};

export type UpdatePageOrderOutput = Page;

export async function updatePageOrder(
  context: Context,
  input: UpdatePageOrderInput,
): Promise<
  Result<
    UpdatePageOrderOutput,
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
        "Cannot update page order in archived project",
      ),
    );
  }

  const updateResult = updateOrder(page, input.newOrder);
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
        "Failed to update page order",
        error,
      ),
    );
  }
}
