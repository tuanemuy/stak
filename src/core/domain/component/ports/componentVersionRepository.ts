import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { ComponentVersion } from "../entity";
import type {
  ComponentId,
  ComponentVersionId,
  SaveType,
  VersionNumber,
} from "../valueObject";
import type { PaginatedResult, Pagination } from "./componentRepository";

export interface ComponentVersionRepository {
  findByComponentId(
    componentId: ComponentId,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<ComponentVersion>, RepositoryError>>;
  findById(
    id: ComponentVersionId,
  ): Promise<Result<ComponentVersion | null, RepositoryError>>;
  save(
    version: ComponentVersion,
  ): Promise<Result<ComponentVersion, RepositoryError>>;
  getLatestVersionNumber(
    componentId: ComponentId,
  ): Promise<Result<VersionNumber, RepositoryError>>;
  countAutoSaveVersions(
    componentId: ComponentId,
  ): Promise<Result<number, RepositoryError>>;
  deleteOldVersions(
    componentId: ComponentId,
    keepCount: number,
    saveType: SaveType,
  ): Promise<Result<void, RepositoryError>>;
}
