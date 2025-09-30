import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  createComponentVersion,
  updateComponentContent as updateContent,
} from "@/core/domain/component/entity";
import type {
  ComponentId,
  ComponentVersionId,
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

export type RestoreComponentVersionInput = {
  componentId: ComponentId;
  versionId: ComponentVersionId;
  userId: UserId;
};

export type RestoreComponentVersionOutput = Component;

export async function restoreComponentVersion(
  context: Context,
  input: RestoreComponentVersionInput,
): Promise<
  Result<
    RestoreComponentVersionOutput,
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
        "You don't have permission to restore version for this component",
      ),
    );
  }

  // archivedステータスのチェック
  if (component.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot restore version for archived component",
      ),
    );
  }

  const versionResult = await context.componentVersionRepository.findById(
    input.versionId,
  );
  if (versionResult.isErr()) {
    return err(versionResult.error);
  }

  const version = versionResult.value;
  if (!version) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Version not found"),
    );
  }

  if (version.componentId !== input.componentId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "Version does not belong to this component",
      ),
    );
  }

  const updateResult = updateContent(component, version.content);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedComponent } = updateResult.value;

  try {
    const savedComponent = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      // Componentを永続化（処理フロー7）
      const saveResult =
        await txContext.componentRepository.save(updatedComponent);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // 復元を記録するバージョンを作成（手動保存扱い）（処理フロー8）
      const latestVersionResult =
        await txContext.componentVersionRepository.getLatestVersionNumber(
          input.componentId,
        );
      if (latestVersionResult.isErr()) {
        throw latestVersionResult.error;
      }

      const newVersionNumber = (latestVersionResult.value + 1) as VersionNumber;

      const restorationVersionResult = createComponentVersion({
        componentId: input.componentId,
        versionNumber: newVersionNumber,
        content: version.content,
        metadata: {
          saveType: "manual",
          description: `Restored from version ${version.versionNumber}`,
        },
      });

      if (restorationVersionResult.isErr()) {
        throw restorationVersionResult.error;
      }

      const saveVersionResult = await txContext.componentVersionRepository.save(
        restorationVersionResult.value,
      );
      if (saveVersionResult.isErr()) {
        throw saveVersionResult.error;
      }

      return saveResult.value;
    });

    return ok(savedComponent);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to restore component version",
        error,
      ),
    );
  }
}
