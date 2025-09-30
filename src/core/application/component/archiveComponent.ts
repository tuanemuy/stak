import { err, ok, type Result } from "neverthrow";
import {
  archiveComponent as archive,
  type Component,
} from "@/core/domain/component/entity";
import type { ComponentId } from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type ArchiveComponentInput = {
  componentId: ComponentId;
  userId: UserId;
};

export type ArchiveComponentOutput = Component;

export async function archiveComponent(
  context: Context,
  input: ArchiveComponentInput,
): Promise<
  Result<
    ArchiveComponentOutput,
    ApplicationError | RepositoryError | ValidationError
  >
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

  if (component.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to archive this component",
      ),
    );
  }

  const archiveResult = archive(component);
  if (archiveResult.isErr()) {
    return err(archiveResult.error);
  }

  const { data: archivedComponent } = archiveResult.value;

  const saveResult = await context.componentRepository.save(archivedComponent);
  if (saveResult.isErr()) {
    return err(saveResult.error);
  }

  return ok(saveResult.value);
}
