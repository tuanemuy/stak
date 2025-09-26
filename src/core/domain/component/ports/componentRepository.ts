import type { Result } from "neverthrow";
import type { UserId } from "../../user/valueObject";
import type { Component } from "../entity";
import type { ComponentId, SearchCriteria } from "../valueObject";

export interface ComponentRepository {
  findById(id: ComponentId): Promise<Result<Component | null, Error>>;
  findByAuthor(userId: UserId): Promise<Result<Component[], Error>>;
  search(criteria: SearchCriteria): Promise<Result<Component[], Error>>;
  save(component: Component): Promise<Result<void, Error>>;
  delete(id: ComponentId): Promise<Result<void, Error>>;
}
