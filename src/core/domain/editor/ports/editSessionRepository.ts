import type { Result } from "neverthrow";
import type { PageId } from "../../page/valueObject";
import type { EditSession } from "../entity";
import type { SessionId } from "../valueObject";

export interface EditSessionRepository {
  findByPageId(pageId: PageId): Promise<Result<EditSession | null, Error>>;
  save(session: EditSession): Promise<Result<void, Error>>;
  delete(id: SessionId): Promise<Result<void, Error>>;
}
