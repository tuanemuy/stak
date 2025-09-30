import { err, ok, type Result } from "neverthrow";
import { deleteComponent as deleteComp } from "@/core/domain/component/entity";
import type { ComponentId } from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type DeleteComponentInput = {
  componentId: ComponentId;
  userId: UserId;
};

export type DeleteComponentOutput = {
  success: boolean;
};

export async function deleteComponent(
  context: Context,
  input: DeleteComponentInput,
): Promise<
  Result<
    DeleteComponentOutput,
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
        "You don't have permission to delete this component",
      ),
    );
  }

  const deleteResult = deleteComp(component);
  if (deleteResult.isErr()) {
    return err(deleteResult.error);
  }

  const { events } = deleteResult.value;

  try {
    await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const deleteComponentResult = await txContext.componentRepository.delete(
        input.componentId,
      );
      if (deleteComponentResult.isErr()) {
        throw deleteComponentResult.error;
      }

      // Outboxパターン: イベントをトランザクション内で保存
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }
    });

    return ok({ success: true });
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to delete component",
        error,
      ),
    );
  }
}
