import { err, ok, type Result } from "neverthrow";
import type { PageVersion } from "@/core/domain/page/entity";
import type {
  PaginatedResult,
  Pagination,
} from "@/core/domain/page/ports/pageRepository";
import type { PageId } from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type ListPageVersionsInput = {
  pageId: PageId;
  userId: UserId;
  pagination?: Pagination;
};

export type ListPageVersionsOutput = PaginatedResult<PageVersion>;

export async function listPageVersions(
  context: Context,
  input: ListPageVersionsInput,
): Promise<Result<ListPageVersionsOutput, ApplicationError | RepositoryError>> {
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
        "You don't have permission to view versions for this page",
      ),
    );
  }

  const versionsResult = await context.pageVersionRepository.findByPageId(
    input.pageId,
    input.pagination,
  );
  if (versionsResult.isErr()) {
    return err(versionsResult.error);
  }

  return ok(versionsResult.value);
}
