import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  updateComponentThumbnail,
} from "@/core/domain/component/entity";
import type { ComponentId } from "@/core/domain/component/valueObject";
import { createThumbnailUrl } from "@/core/domain/component/valueObject";
import type {
  ImageUrl,
  UploadFile,
} from "@/core/domain/imageUpload/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type {
  ExternalServiceError,
  RepositoryError,
} from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UploadThumbnailInput = {
  componentId: ComponentId;
  userId: UserId;
  file: UploadFile;
};

export type UploadThumbnailOutput = Component;

export async function uploadThumbnail(
  context: Context,
  input: UploadThumbnailInput,
): Promise<
  Result<
    UploadThumbnailOutput,
    ApplicationError | RepositoryError | ExternalServiceError | ValidationError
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

  // Upload image using ImageUploadService
  const uploadResult = await context.imageUploadService.upload(input.file, {
    type: "thumbnail",
    maxSize: 2_097_152, // 2MB as per spec
    allowedFormats: ["image/png", "image/jpeg", "image/webp"],
    userId: input.userId,
  });

  if (uploadResult.isErr()) {
    return err(uploadResult.error);
  }

  const newThumbnailUrl = uploadResult.value;

  const updateResult = updateComponentThumbnail(
    component,
    createThumbnailUrl(newThumbnailUrl),
  );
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

    // Delete old thumbnail after successful transaction (fire and forget)
    if (component.thumbnailUrl) {
      context.imageUploadService
        .delete(component.thumbnailUrl as unknown as ImageUrl)
        .catch((error) => {
          console.error("Failed to delete old thumbnail:", error);
        });
    }

    return ok(savedComponent);
  } catch (error) {
    // Cleanup uploaded image if transaction fails
    await context.imageUploadService.delete(newThumbnailUrl);

    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to upload component thumbnail",
        error,
      ),
    );
  }
}
