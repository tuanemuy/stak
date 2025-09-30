import { err, ok, type Result } from "neverthrow";
import type {
  ImageUrl,
  UploadFile,
  UploadOptions,
} from "@/core/domain/imageUpload/valueObject";
import type { ExternalServiceError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type UploadImageInput = {
  file: UploadFile;
  options: UploadOptions;
};

export type UploadImageOutput = {
  imageUrl: ImageUrl;
};

export async function upload(
  context: Context,
  input: UploadImageInput,
): Promise<Result<UploadImageOutput, ApplicationError | ExternalServiceError>> {
  // Upload file (validation is handled by the adapter layer)
  const uploadResult = await context.imageUploadService.upload(
    input.file,
    input.options,
  );
  if (uploadResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to upload image",
        uploadResult.error,
      ),
    );
  }

  return ok({
    imageUrl: uploadResult.value,
  });
}
