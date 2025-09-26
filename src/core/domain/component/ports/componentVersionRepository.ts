import type { Result } from "neverthrow";
import type { ComponentVersion } from "../entity";
import type { ComponentId, SemanticVersion, VersionId } from "../valueObject";

export interface ComponentVersionRepository {
  findByComponentId(
    componentId: ComponentId,
  ): Promise<Result<ComponentVersion[], Error>>;
  findByVersion(
    componentId: ComponentId,
    version: SemanticVersion,
  ): Promise<Result<ComponentVersion | null, Error>>;
  save(version: ComponentVersion): Promise<Result<void, Error>>;
}
