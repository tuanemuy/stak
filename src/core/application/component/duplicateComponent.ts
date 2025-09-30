import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  createComponent as createComponentEntity,
  createComponentVersion,
} from "@/core/domain/component/entity";
import type {
  ComponentId,
  ComponentName,
} from "@/core/domain/component/valueObject";
import {
  createComponentName,
  createVersionNumber,
} from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type DuplicateComponentInput = {
  componentId: ComponentId;
  userId: UserId;
  newName?: ComponentName;
};

export type DuplicateComponentOutput = Component;

export async function duplicateComponent(
  context: Context,
  input: DuplicateComponentInput,
): Promise<
  Result<
    DuplicateComponentOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  const componentResult = await context.componentRepository.findById(
    input.componentId,
  );
  if (componentResult.isErr()) {
    return err(componentResult.error);
  }

  const originalComponent = componentResult.value;
  if (!originalComponent) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.NOT_FOUND,
        "Component not found",
      ),
    );
  }

  // アクセス権限チェック: 所有者、またはpublic
  if (
    originalComponent.ownerId !== input.userId &&
    originalComponent.status !== "public"
  ) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to duplicate this component",
      ),
    );
  }

  // Generate default name if not provided
  const newName =
    input.newName ?? createComponentName(`${originalComponent.name} (Copy)`);

  const newComponentResult = createComponentEntity({
    ownerId: input.userId,
    name: newName,
    description: originalComponent.description,
    category: originalComponent.category,
    tags: originalComponent.tags,
  });

  if (newComponentResult.isErr()) {
    return err(newComponentResult.error);
  }

  const { data: newComponent, events } = newComponentResult.value;

  const duplicatedComponent: Component = {
    ...newComponent,
    content: originalComponent.content,
    thumbnailUrl: null,
  };

  try {
    const savedComponent = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult =
        await txContext.componentRepository.save(duplicatedComponent);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // Create initial version
      const versionResult = createComponentVersion({
        componentId: duplicatedComponent.id,
        versionNumber: createVersionNumber(1),
        content: duplicatedComponent.content,
        metadata: {
          saveType: "manual",
          description: "Initial version (duplicated)",
        },
      });

      if (versionResult.isErr()) {
        throw versionResult.error;
      }

      const saveVersionResult = await txContext.componentVersionRepository.save(
        versionResult.value,
      );
      if (saveVersionResult.isErr()) {
        throw saveVersionResult.error;
      }

      // Outboxパターン: イベントをトランザクション内で保存
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }

      return saveResult.value;
    });

    return ok(savedComponent);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to duplicate component",
        error,
      ),
    );
  }
}
