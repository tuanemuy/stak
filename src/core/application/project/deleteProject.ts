import { err, ok, type Result } from "neverthrow";
import { deleteProject as deleteProjectEntity } from "@/core/domain/project/entity";
import type { ProjectId } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type DeleteProjectInput = {
  projectId: ProjectId;
  userId: UserId;
};

export type DeleteProjectOutput = {
  success: boolean;
};

export async function deleteProject(
  context: Context,
  input: DeleteProjectInput,
): Promise<
  Result<
    DeleteProjectOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  // Find project
  const projectResult = await context.projectRepository.findById(
    input.projectId,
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

  // Check ownership
  if (project.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to delete this project",
      ),
    );
  }

  // Delete project entity
  const deleteResult = deleteProjectEntity(project);
  if (deleteResult.isErr()) {
    return err(deleteResult.error);
  }

  const { events } = deleteResult.value;

  // Delete project and related data in transaction
  try {
    await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      // Delete all pages in the project
      const deletePagesResult =
        await txContext.pageRepository.deleteByProjectId(input.projectId);
      if (deletePagesResult.isErr()) {
        throw deletePagesResult.error;
      }

      // Delete project
      const deleteProjectResult = await txContext.projectRepository.delete(
        input.projectId,
      );
      if (deleteProjectResult.isErr()) {
        throw deleteProjectResult.error;
      }

      // Outboxパターン: イベントをトランザクション内で保存
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }
    });

    // Delete images associated with the project (fire and forget)
    context.imageUploadService
      .deleteByProject(input.projectId)
      .catch((error) => {
        context.logger?.error("Failed to delete project images", error);
      });

    return ok({ success: true });
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to delete project",
        error,
      ),
    );
  }
}
