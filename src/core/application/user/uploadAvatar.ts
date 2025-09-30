import { err, ok, type Result } from "neverthrow";
import type {
  ImageType,
  UploadFile,
} from "@/core/domain/imageUpload/valueObject";
import {
  ALLOWED_FORMATS,
  FILE_SIZE_LIMITS,
  imageUrlSchema,
} from "@/core/domain/imageUpload/valueObject";
import { updateUserAvatar } from "@/core/domain/user/entity";
import {
  type AvatarUrl,
  avatarUrlSchema,
  type UserId,
} from "@/core/domain/user/valueObject";
import { ExternalServiceError, RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UploadAvatarInput = {
  userId: UserId;
  file: UploadFile;
};

export type UploadAvatarOutput = {
  avatarUrl: AvatarUrl;
};

export async function uploadAvatar(
  context: Context,
  input: UploadAvatarInput,
): Promise<
  Result<
    UploadAvatarOutput,
    ApplicationError | RepositoryError | ValidationError | ExternalServiceError
  >
> {
  try {
    return await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      // Find user
      const userResult = await txContext.userRepository.findById(input.userId);
      if (userResult.isErr()) {
        throw userResult.error;
      }

      const user = userResult.value;
      if (!user) {
        throw new ApplicationError(
          ApplicationErrorCode.NOT_FOUND,
          "User not found",
        );
      }

      // Check if user is active
      if (user.status !== "active") {
        throw new ApplicationError(
          ApplicationErrorCode.PERMISSION_DENIED,
          "User account is not active",
        );
      }

      // Upload new avatar
      const imageType: ImageType = "avatar";
      const uploadResult = await context.imageUploadService.upload(input.file, {
        type: imageType,
        maxSize: FILE_SIZE_LIMITS[imageType],
        allowedFormats: ALLOWED_FORMATS[imageType],
        userId: input.userId,
      });

      if (uploadResult.isErr()) {
        throw uploadResult.error;
      }

      // Validate avatar URL format
      const avatarValidation = avatarUrlSchema.safeParse(uploadResult.value);
      if (!avatarValidation.success) {
        throw new ApplicationError(
          ApplicationErrorCode.INTERNAL_ERROR,
          "Invalid avatar URL format",
        );
      }

      const newAvatarUrl = avatarValidation.data;

      // Delete old avatar if exists
      if (user.avatarUrl) {
        // Validate old avatar URL as ImageUrl
        const oldAvatarValidation = imageUrlSchema.safeParse(user.avatarUrl);
        if (oldAvatarValidation.success) {
          const deleteResult = await context.imageUploadService.delete(
            oldAvatarValidation.data,
          );
          // Log error but don't fail the operation if old avatar deletion fails
          if (deleteResult.isErr()) {
            console.error("Failed to delete old avatar:", deleteResult.error);
          }
        } else {
          console.error("Old avatar URL is invalid:", user.avatarUrl);
        }
      }

      // Update avatar
      const updateResult = updateUserAvatar(user, newAvatarUrl);
      if (updateResult.isErr()) {
        throw updateResult.error;
      }

      const { data: updatedUser } = updateResult.value;

      // Save user
      const saveResult = await txContext.userRepository.save(updatedUser);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      return ok({
        avatarUrl: newAvatarUrl,
      });
    });
  } catch (error) {
    if (
      error instanceof ApplicationError ||
      error instanceof RepositoryError ||
      error instanceof ExternalServiceError
    ) {
      return err(error);
    }

    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to upload avatar",
        error,
      ),
    );
  }
}
