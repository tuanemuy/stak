import type { Result } from "neverthrow";
import type { UserId } from "../../user/valueObject";
import type { Template } from "../entity";
import type { SearchCriteria, TemplateId } from "../valueObject";

export interface TemplateRepository {
  findById(id: TemplateId): Promise<Result<Template | null, Error>>;
  findByAuthor(userId: UserId): Promise<Result<Template[], Error>>;
  search(criteria: SearchCriteria): Promise<Result<Template[], Error>>;
  save(template: Template): Promise<Result<void, Error>>;
  delete(id: TemplateId): Promise<Result<void, Error>>;
}
