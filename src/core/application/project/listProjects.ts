import { err, ok, type Result } from "neverthrow";
import type { Project } from "@/core/domain/project/entity";
import type {
  PaginatedResult,
  Pagination,
  ProjectFilter,
} from "@/core/domain/project/ports/projectRepository";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import type { Context } from "../context";

export type ListProjectsInput = {
  userId: UserId;
  filter?: ProjectFilter;
  pagination?: Pagination;
};

export type ListProjectsOutput = PaginatedResult<Project>;

export async function listProjects(
  context: Context,
  input: ListProjectsInput,
): Promise<Result<ListProjectsOutput, RepositoryError>> {
  const projectsResult = await context.projectRepository.findByOwnerId(
    input.userId,
    input.filter,
    input.pagination,
  );
  if (projectsResult.isErr()) {
    return err(projectsResult.error);
  }

  return ok(projectsResult.value);
}
