import type { Result } from "neverthrow";
import type { PageContent } from "../entity";
import type { PageId } from "../valueObject";

export interface PageContentRepository {
  findByPageId(pageId: PageId): Promise<Result<PageContent | null, Error>>;
  save(content: PageContent): Promise<Result<void, Error>>;
}
