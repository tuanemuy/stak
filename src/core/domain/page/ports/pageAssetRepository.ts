import type { Result } from "neverthrow";
import type { PageAsset } from "../entity";
import type { AssetId, PageId } from "../valueObject";

export interface PageAssetRepository {
  findByPageId(pageId: PageId): Promise<Result<PageAsset[], Error>>;
  findById(id: AssetId): Promise<Result<PageAsset | null, Error>>;
  save(asset: PageAsset): Promise<Result<void, Error>>;
  delete(id: AssetId): Promise<Result<void, Error>>;
}
