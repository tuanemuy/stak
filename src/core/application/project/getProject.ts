import { err, ok, type Result } from "neverthrow";
import type { Project } from "@/core/domain/project/entity";
import type { ProjectId } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type GetProjectInput = {
  projectId: ProjectId;
  userId: UserId;
};

export type GetProjectOutput = Project;

export async function getProject(
  context: Context,
  input: GetProjectInput,
): Promise<Result<GetProjectOutput, ApplicationError | RepositoryError>> {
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
        "You don't have permission to access this project",
      ),
    );
  }

  return ok(project);
}
