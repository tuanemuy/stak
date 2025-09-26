import type { Result } from "neverthrow";
import type { PageVersion } from "../entity";
import type { PageId } from "../valueObject";

export interface PageVersionRepository {
  findByPageId(
    pageId: PageId,
    limit?: number,
  ): Promise<Result<PageVersion[], Error>>;
  findByVersion(
    pageId: PageId,
    version: number,
  ): Promise<Result<PageVersion | null, Error>>;
  save(version: PageVersion): Promise<Result<void, Error>>;
  deleteOldVersions(
    pageId: PageId,
    keepCount: number,
  ): Promise<Result<void, Error>>;
}
