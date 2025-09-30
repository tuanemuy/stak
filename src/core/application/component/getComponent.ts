import { err, ok, type Result } from "neverthrow";
import type { Component } from "@/core/domain/component/entity";
import type { ComponentId } from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type GetComponentInput = {
  componentId: ComponentId;
  userId: UserId;
};

export type GetComponentOutput = Component;

export async function getComponent(
  context: Context,
  input: GetComponentInput,
): Promise<Result<GetComponentOutput, ApplicationError | RepositoryError>> {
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

  // Check ownership or public status
  if (component.ownerId !== input.userId && component.status !== "public") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to access this component",
      ),
    );
  }

  return ok(component);
}
