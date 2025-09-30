import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  publishComponent as publish,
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

export type PublishComponentInput = {
  componentId: ComponentId;
  userId: UserId;
};

export type PublishComponentOutput = Component;

export async function publishComponent(
  context: Context,
  input: PublishComponentInput,
): Promise<
  Result<
    PublishComponentOutput,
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
        "You don't have permission to publish this component",
      ),
    );
  }

  if (component.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot publish archived component",
      ),
    );
  }

  const publishResult = publish(component);
  if (publishResult.isErr()) {
    return err(publishResult.error);
  }

  const { data: publishedComponent, events } = publishResult.value;

  try {
    const savedComponent = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult =
        await txContext.componentRepository.save(publishedComponent);
      if (saveResult.isErr()) {
        throw saveResult.error;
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
        "Failed to publish component",
        error,
      ),
    );
  }
}
