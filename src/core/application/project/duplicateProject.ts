import { err, ok, type Result } from "neverthrow";
import {
  createProject as createProjectEntity,
  type Project,
} from "@/core/domain/project/entity";
import type { ProjectId, ProjectName } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type DuplicateProjectInput = {
  projectId: ProjectId;
  userId: UserId;
  newName?: ProjectName;
};

export type DuplicateProjectOutput = Project;

export async function duplicateProject(
  context: Context,
  input: DuplicateProjectInput,
): Promise<
  Result<
    DuplicateProjectOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  // Find original project
  const projectResult = await context.projectRepository.findById(
    input.projectId,
  );
  if (projectResult.isErr()) {
    return err(projectResult.error);
  }

  const originalProject = projectResult.value;
  if (!originalProject) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Project not found"),
    );
  }

  // Check ownership
  if (originalProject.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to duplicate this project",
      ),
    );
  }

  // Determine new name
  const newName =
    input.newName || (`${originalProject.name} (Copy)` as ProjectName);

  // Create new project entity
  const newProjectResult = createProjectEntity({
    ownerId: input.userId,
    name: newName,
    description: originalProject.description,
  });

  if (newProjectResult.isErr()) {
    return err(newProjectResult.error);
  }

  const { data: newProject, events } = newProjectResult.value;

  // Copy metadata from original project
  const duplicatedProject: Project = {
    ...newProject,
    title: originalProject.title,
    thumbnail: originalProject.thumbnail,
    favicon: originalProject.favicon,
  };

  // Save project in transaction
  try {
    const savedProject = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult =
        await txContext.projectRepository.save(duplicatedProject);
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

    return ok(savedProject);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to duplicate project",
        error,
      ),
    );
  }
}
