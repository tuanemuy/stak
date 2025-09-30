import { err, ok, type Result } from "neverthrow";
import type { Project } from "@/core/domain/project/entity";
import { updatePublishStatus as updateStatus } from "@/core/domain/project/entity";
import type {
  ProjectId,
  ProjectStatus,
  SEOWarning,
} from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdatePublishStatusInput = {
  projectId: ProjectId;
  userId: UserId;
  status: ProjectStatus;
};

export type UpdatePublishStatusOutput = {
  project: Project;
  warnings: SEOWarning[];
};

export async function updatePublishStatus(
  context: Context,
  input: UpdatePublishStatusInput,
): Promise<
  Result<
    UpdatePublishStatusOutput,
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
        "You don't have permission to update this project",
      ),
    );
  }

  // Update status
  const updateResult = updateStatus(project, input.status);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedProject, events, warnings } = updateResult.value;

  // Save project in transaction
  try {
    const savedProject = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.projectRepository.save(updatedProject);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // Outboxパターン: イベントをトランザクション内で保存
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }

      return saveResult.value;
    });

    return ok({
      project: savedProject,
      warnings: warnings ?? [],
    });
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to update project status",
        error,
      ),
    );
  }
}
