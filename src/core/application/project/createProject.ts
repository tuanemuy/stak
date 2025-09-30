import { err, ok, type Result } from "neverthrow";
import type { Project } from "@/core/domain/project/entity";
import { createProject as createProjectEntity } from "@/core/domain/project/entity";
import type {
  ProjectDescription,
  ProjectName,
} from "@/core/domain/project/valueObject";
import { createProjectDescription } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type CreateProjectInput = {
  ownerId: UserId;
  name: ProjectName;
  description?: ProjectDescription;
};

export type CreateProjectOutput = Project;

export async function createProject(
  context: Context,
  input: CreateProjectInput,
): Promise<
  Result<
    CreateProjectOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  // Create project entity
  const projectResult = createProjectEntity({
    ownerId: input.ownerId,
    name: input.name,
    description: input.description ?? createProjectDescription(""),
  });

  if (projectResult.isErr()) {
    return err(projectResult.error);
  }

  const { data: project, events } = projectResult.value;

  // Save project in transaction
  try {
    const savedProject = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.projectRepository.save(project);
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
        "Failed to create project",
        error,
      ),
    );
  }
}
