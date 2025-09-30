import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  createComponent as createComponentEntity,
  createComponentVersion,
} from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentName,
  ComponentTag,
  VersionNumber,
} from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type CreateComponentInput = {
  ownerId: UserId;
  name: ComponentName;
  description: ComponentDescription;
  category: ComponentCategory;
  tags: ComponentTag[];
};

export type CreateComponentOutput = Component;

export async function createComponent(
  context: Context,
  input: CreateComponentInput,
): Promise<
  Result<
    CreateComponentOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  const componentResult = createComponentEntity({
    ownerId: input.ownerId,
    name: input.name,
    description: input.description,
    category: input.category,
    tags: input.tags,
  });

  if (componentResult.isErr()) {
    return err(componentResult.error);
  }

  const { data: component, events } = componentResult.value;

  try {
    const savedComponent = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.componentRepository.save(component);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // 初期バージョンを保存（処理フロー5）
      const initialVersionResult = createComponentVersion({
        componentId: component.id,
        versionNumber: 1 as VersionNumber,
        content: component.content,
        metadata: {
          saveType: "manual",
          description: "Initial version",
        },
      });

      if (initialVersionResult.isErr()) {
        throw initialVersionResult.error;
      }

      const saveVersionResult = await txContext.componentVersionRepository.save(
        initialVersionResult.value,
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
        "Failed to create component",
        error,
      ),
    );
  }
}
