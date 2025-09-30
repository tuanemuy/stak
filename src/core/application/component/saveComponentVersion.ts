import { err, ok, type Result } from "neverthrow";
import {
  type ComponentVersion,
  createComponentVersion,
} from "@/core/domain/component/entity";
import type {
  ComponentId,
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

export type SaveComponentVersionInput = {
  componentId: ComponentId;
  userId: UserId;
  description?: string;
};

export type SaveComponentVersionOutput = ComponentVersion;

export async function saveComponentVersion(
  context: Context,
  input: SaveComponentVersionInput,
): Promise<
  Result<
    SaveComponentVersionOutput,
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
        "You don't have permission to save version for this component",
      ),
    );
  }

  // Check if component is archived
  if (component.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot save version for archived component",
      ),
    );
  }

  const latestVersionResult =
    await context.componentVersionRepository.getLatestVersionNumber(
      input.componentId,
    );
  if (latestVersionResult.isErr()) {
    return err(latestVersionResult.error);
  }

  const versionNumber = (latestVersionResult.value + 1) as VersionNumber;

  const versionResult = createComponentVersion({
    componentId: input.componentId,
    versionNumber,
    content: component.content,
    metadata: {
      saveType: "manual",
      description: input.description,
    },
  });

  if (versionResult.isErr()) {
    return err(versionResult.error);
  }

  const version = versionResult.value;

  try {
    const savedVersion = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult =
        await txContext.componentVersionRepository.save(version);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      return saveResult.value;
    });

    return ok(savedVersion);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to save component version",
        error,
      ),
    );
  }
}
