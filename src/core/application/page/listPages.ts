import { err, ok, type Result } from "neverthrow";
import type { Page } from "@/core/domain/page/entity";
import type {
  PageFilter,
  PaginatedResult,
  Pagination,
} from "@/core/domain/page/ports/pageRepository";
import type { ProjectId } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type ListPagesInput = {
  projectId: ProjectId;
  userId: UserId;
  filter?: PageFilter;
  pagination?: Pagination;
};

export type ListPagesOutput = PaginatedResult<Page>;

export async function listPages(
  context: Context,
  input: ListPagesInput,
): Promise<Result<ListPagesOutput, ApplicationError | RepositoryError>> {
  // Check project ownership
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

  if (project.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to list pages for this project",
      ),
    );
  }

  const pagesResult = await context.pageRepository.findByProjectId(
    input.projectId,
    input.filter,
    input.pagination,
  );
  if (pagesResult.isErr()) {
    return err(pagesResult.error);
  }

  return ok(pagesResult.value);
}
