import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type { ImageUrl, UploadFile, UploadOptions } from "../valueObject";

export interface ImageUploadService {
  upload(
    file: UploadFile,
    options: UploadOptions,
  ): Promise<Result<ImageUrl, ExternalServiceError>>;
  delete(imageUrl: ImageUrl): Promise<Result<void, ExternalServiceError>>;
  deleteByProject(
    projectId: string,
  ): Promise<Result<void, ExternalServiceError>>;
}
