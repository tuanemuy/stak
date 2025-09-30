import { err, ok, type Result } from "neverthrow";
import type { Project } from "@/core/domain/project/entity";
import { updateProject as updateProjectEntity } from "@/core/domain/project/entity";
import type {
  ProjectDescription,
  ProjectId,
  ProjectName,
} from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdateProjectInput = {
  projectId: ProjectId;
  userId: UserId;
  name?: ProjectName;
  description?: ProjectDescription;
};

export type UpdateProjectOutput = Project;

export async function updateProject(
  context: Context,
  input: UpdateProjectInput,
): Promise<
  Result<
    UpdateProjectOutput,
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

  // Check if archived
  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_INPUT,
        "Cannot update archived project",
      ),
    );
  }

  // Update project
  const updateResult = updateProjectEntity(project, {
    name: input.name,
    description: input.description,
  });
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedProject } = updateResult.value;

  // Save project
  const saveResult = await context.projectRepository.save(updatedProject);
  if (saveResult.isErr()) {
    return err(saveResult.error);
  }

  return ok(saveResult.value);
}
