import type { Result } from "neverthrow";
import type { OptimizationOptions, PageId, Url } from "../valueObject";

export interface AssetStorageService {
  upload(file: File, pageId: PageId): Promise<Result<Url, Error>>;
  delete(url: Url): Promise<Result<void, Error>>;
  optimize(url: Url, options: OptimizationOptions): Promise<Result<Url, Error>>;
  getUsage(pageId: PageId): Promise<Result<number, Error>>;
}
