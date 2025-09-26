import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { UserId } from "../../user/valueObject";
import type { Project } from "../entity";
import type {
  DomainName,
  ProjectId,
  ProjectStatus,
  PublishStatus,
} from "../valueObject";

export interface SearchCriteria {
  userId?: UserId;
  status?: ProjectStatus;
  publishStatus?: PublishStatus;
  searchTerm?: string;
  sortBy?: "name" | "createdAt" | "updatedAt";
  order?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  projects: Project[];
  total: number;
}

export interface ProjectRepository {
  findById(id: ProjectId): Promise<Result<Project | null, RepositoryError>>;
  findByUserId(userId: UserId): Promise<Result<Project[], RepositoryError>>;
  findByDomain(
    domain: DomainName,
  ): Promise<Result<Project | null, RepositoryError>>;
  search(
    criteria: SearchCriteria,
  ): Promise<Result<SearchResult, RepositoryError>>;
  save(project: Project): Promise<Result<Project, RepositoryError>>;
  update(project: Project): Promise<Result<Project, RepositoryError>>;
  delete(id: ProjectId): Promise<Result<void, RepositoryError>>;
  exists(id: ProjectId): Promise<Result<boolean, RepositoryError>>;
  countByUserId(userId: UserId): Promise<Result<number, RepositoryError>>;
}
