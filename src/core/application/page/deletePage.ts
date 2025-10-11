import { err, ok, type Result } from "neverthrow";
import { deletePage as deletePageEntity } from "@/core/domain/page/entity";
import type { PageId } from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type DeletePageInput = {
  pageId: PageId;
  userId: UserId;
};

export type DeletePageOutput = {
  success: boolean;
};

export async function deletePage(
  context: Context,
  input: DeletePageInput,
): Promise<
  Result<DeletePageOutput, ApplicationError | RepositoryError | ValidationError>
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
        "You don't have permission to delete this page",
      ),
    );
  }

  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot delete page in archived project",
      ),
    );
  }

  const deleteResult = deletePageEntity(page);
  if (deleteResult.isErr()) {
    return err(deleteResult.error);
  }

  const { events } = deleteResult.value;

  try {
    await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      // 子ページの parentPageId を null に設定
      const clearChildrenResult =
        await txContext.pageRepository.clearChildrenParentPageId(input.pageId);
      if (clearChildrenResult.isErr()) {
        throw clearChildrenResult.error;
      }

      const deletePageResult = await txContext.pageRepository.delete(
        input.pageId,
      );
      if (deletePageResult.isErr()) {
        throw deletePageResult.error;
      }

      // Outboxパターン: イベントをトランザクション内で保存
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }
    });

    return ok({ success: true });
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to delete page",
        error,
      ),
    );
  }
}
