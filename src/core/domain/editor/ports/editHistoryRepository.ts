import type { Result } from "neverthrow";
import type { PageId } from "../../page/valueObject";
import type { EditHistory } from "../entity";

export interface EditHistoryRepository {
  findByPageId(
    pageId: PageId,
    limit?: number,
  ): Promise<Result<EditHistory[], Error>>;
  save(history: EditHistory): Promise<Result<void, Error>>;
  deleteOldHistory(
    pageId: PageId,
    keepDays: number,
  ): Promise<Result<void, Error>>;
}
