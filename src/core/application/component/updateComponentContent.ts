import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  createComponentVersion,
  type JsonValue,
  updateComponentContent as updateContent,
} from "@/core/domain/component/entity";
import type { ComponentId } from "@/core/domain/component/valueObject";
import { createVersionNumber } from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

const MAX_AUTO_SAVE_THRESHOLD = 60;
const MAX_AUTO_SAVE_VERSIONS = 50;

export type UpdateComponentContentInput = {
  componentId: ComponentId;
  userId: UserId;
  content: JsonValue;
};

export type UpdateComponentContentOutput = Component;

export async function updateComponentContent(
  context: Context,
  input: UpdateComponentContentInput,
): Promise<
  Result<
    UpdateComponentContentOutput,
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

  const updateResult = updateContent(component, input.content);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedComponent } = updateResult.value;

  // Execute component save, version save, and cleanup in a transaction
  return await context.db.transaction(async (tx) => {
    const txContext = context.withTransaction(tx);

    // Save updated component
    const saveResult =
      await txContext.componentRepository.save(updatedComponent);
    if (saveResult.isErr()) {
      return err(saveResult.error);
    }

    // Create auto-save version
    const latestVersionResult =
      await txContext.componentVersionRepository.getLatestVersionNumber(
        input.componentId,
      );
    if (latestVersionResult.isErr()) {
      return err(latestVersionResult.error);
    }

    const versionResult = createComponentVersion({
      componentId: input.componentId,
      versionNumber: createVersionNumber(latestVersionResult.value + 1),
      content: input.content,
      metadata: { saveType: "auto" },
    });

    if (versionResult.isErr()) {
      return err(versionResult.error);
    }

    const saveVersionResult = await txContext.componentVersionRepository.save(
      versionResult.value,
    );
    if (saveVersionResult.isErr()) {
      return err(saveVersionResult.error);
    }

    // Check if cleanup is needed
    const countResult =
      await txContext.componentVersionRepository.countAutoSaveVersions(
        input.componentId,
      );
    if (countResult.isErr()) {
      return err(countResult.error);
    }

    if (countResult.value > MAX_AUTO_SAVE_THRESHOLD) {
      const cleanupResult =
        await txContext.componentVersionRepository.deleteOldVersions(
          input.componentId,
          MAX_AUTO_SAVE_VERSIONS,
          "auto",
        );
      if (cleanupResult.isErr()) {
        return err(cleanupResult.error);
      }
    }

    return ok(saveResult.value);
  });
}
