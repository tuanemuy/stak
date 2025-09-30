import { err, ok, type Result } from "neverthrow";
import type { ComponentVersion } from "@/core/domain/component/entity";
import type {
  PaginatedResult,
  Pagination,
} from "@/core/domain/component/ports/componentRepository";
import type { ComponentId } from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type ListComponentVersionsInput = {
  componentId: ComponentId;
  userId: UserId;
  pagination?: Pagination;
};

export type ListComponentVersionsOutput = PaginatedResult<ComponentVersion>;

export async function listComponentVersions(
  context: Context,
  input: ListComponentVersionsInput,
): Promise<
  Result<ListComponentVersionsOutput, ApplicationError | RepositoryError>
> {
  const componentResult = await context.componentRepository.findById(
    input.componentId,
  );
  if (componentResult.isErr()) {
    return err(componentResult.error);
  }

  const component = componentResult.value;
  if (!component) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.NOT_FOUND,
        "Component not found",
      ),
    );
  }

  // アクセス権限チェック: 所有者、またはpublic
  if (component.ownerId !== input.userId && component.status !== "public") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to view versions for this component",
      ),
    );
  }

  const versionsResult =
    await context.componentVersionRepository.findByComponentId(
      input.componentId,
      input.pagination,
    );
  if (versionsResult.isErr()) {
    return err(versionsResult.error);
  }

  return ok(versionsResult.value);
}
