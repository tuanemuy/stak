import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { UserId } from "../../user/valueObject";
import type { Project } from "../entity";
import type { ProjectId, ProjectStatus } from "../valueObject";

export type ProjectFilter = {
  query?: string;
  status?: ProjectStatus;
  sortBy?: "createdAt" | "updatedAt" | "name";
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

export interface ProjectRepository {
  findById(id: ProjectId): Promise<Result<Project | null, RepositoryError>>;
  findByOwnerId(
    ownerId: UserId,
    filter?: ProjectFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Project>, RepositoryError>>;
  save(project: Project): Promise<Result<Project, RepositoryError>>;
  delete(id: ProjectId): Promise<Result<void, RepositoryError>>;
}
