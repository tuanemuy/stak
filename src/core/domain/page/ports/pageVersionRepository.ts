import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { PageVersion } from "../entity";
import type {
  PageId,
  PageVersionId,
  SaveType,
  VersionNumber,
} from "../valueObject";
import type { PaginatedResult, Pagination } from "./pageRepository";

export interface PageVersionRepository {
  findByPageId(
    pageId: PageId,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<PageVersion>, RepositoryError>>;
  findById(
    id: PageVersionId,
  ): Promise<Result<PageVersion | null, RepositoryError>>;
  save(version: PageVersion): Promise<Result<PageVersion, RepositoryError>>;
  getLatestVersionNumber(
    pageId: PageId,
  ): Promise<Result<VersionNumber | null, RepositoryError>>;
  countAutoSaveVersions(
    pageId: PageId,
  ): Promise<Result<number, RepositoryError>>;
  deleteOldVersions(
    pageId: PageId,
    keepCount: number,
    saveType: SaveType,
  ): Promise<Result<void, RepositoryError>>;
}
