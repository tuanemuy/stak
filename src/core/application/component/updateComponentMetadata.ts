import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  updateComponentMetadata as updateMetadata,
} from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentId,
  ComponentName,
  ComponentTag,
} from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdateComponentMetadataInput = {
  componentId: ComponentId;
  userId: UserId;
  name?: ComponentName;
  description?: ComponentDescription;
  category?: ComponentCategory;
  tags?: ComponentTag[];
};

export type UpdateComponentMetadataOutput = Component;

export async function updateComponentMetadata(
  context: Context,
  input: UpdateComponentMetadataInput,
): Promise<
  Result<
    UpdateComponentMetadataOutput,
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
        "You don't have permission to update this component",
      ),
    );
  }

  if (component.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot update archived component",
      ),
    );
  }

  const updateResult = updateMetadata(component, {
    name: input.name,
    description: input.description,
    category: input.category,
    tags: input.tags,
  });
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedComponent } = updateResult.value;

  try {
    const savedComponent = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult =
        await txContext.componentRepository.save(updatedComponent);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      return saveResult.value;
    });

    return ok(savedComponent);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to update component metadata",
        error,
      ),
    );
  }
}
