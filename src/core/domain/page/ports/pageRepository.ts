import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { ProjectId } from "../../project/valueObject";
import type { Page } from "../entity";
import type { PageId, PagePath } from "../valueObject";

export type PageFilter = {
  query?: string;
  sortBy?: "order" | "createdAt" | "updatedAt" | "name";
  sortOrder?: "asc" | "desc";
};

export type Pagination = {
  page: number;
  limit: number;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export interface PageRepository {
  findById(id: PageId): Promise<Result<Page | null, RepositoryError>>;
  findByProjectId(
    projectId: ProjectId,
    filter?: PageFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Page>, RepositoryError>>;
  findByPath(
    projectId: ProjectId,
    path: PagePath,
  ): Promise<Result<Page | null, RepositoryError>>;
  findByParentPageId(
    parentPageId: PageId | null,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Page>, RepositoryError>>;
  save(page: Page): Promise<Result<Page, RepositoryError>>;
  delete(id: PageId): Promise<Result<void, RepositoryError>>;
  deleteByProjectId(
    projectId: ProjectId,
  ): Promise<Result<void, RepositoryError>>;
  clearChildrenParentPageId(
    parentPageId: PageId,
  ): Promise<Result<void, RepositoryError>>;
  isPathUnique(
    projectId: ProjectId,
    path: PagePath,
    excludePageId?: PageId,
  ): Promise<Result<boolean, RepositoryError>>;
  hasCircularReference(
    pageId: PageId,
    parentPageId: PageId,
  ): Promise<Result<boolean, RepositoryError>>;
  getMaxOrder(projectId: ProjectId): Promise<Result<number, RepositoryError>>;
}
