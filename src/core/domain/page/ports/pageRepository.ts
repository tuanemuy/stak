import type { Result } from "neverthrow";
import type { ProjectId } from "../../project/valueObject";
import type { Page } from "../entity";
import type { PageId, PagePath } from "../valueObject";

export interface PageRepository {
  findById(id: PageId): Promise<Result<Page | null, Error>>;
  findByProjectId(projectId: ProjectId): Promise<Result<Page[], Error>>;
  findByPath(
    projectId: ProjectId,
    path: PagePath,
  ): Promise<Result<Page | null, Error>>;
  save(page: Page): Promise<Result<void, Error>>;
  delete(id: PageId): Promise<Result<void, Error>>;
}
