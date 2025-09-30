import { err, ok, type Result } from "neverthrow";
import type { ImageUrl } from "@/core/domain/imageUpload/valueObject";
import type { ExternalServiceError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type DeleteImageInput = {
  imageUrl: ImageUrl;
};

export type DeleteImageOutput = {
  success: boolean;
};

export async function deleteImage(
  context: Context,
  input: DeleteImageInput,
): Promise<Result<DeleteImageOutput, ApplicationError | ExternalServiceError>> {
  const deleteResult = await context.imageUploadService.delete(input.imageUrl);
  if (deleteResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to delete image",
        deleteResult.error,
      ),
    );
  }

  return ok({
    success: true,
  });
}
