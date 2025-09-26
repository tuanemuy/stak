import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type { ProjectId } from "../valueObject";

export interface StorageService {
  uploadThumbnail(
    projectId: ProjectId,
    file: File,
  ): Promise<Result<string, ExternalServiceError>>;
  deleteProjectAssets(
    projectId: ProjectId,
  ): Promise<Result<void, ExternalServiceError>>;
  getStorageUsage(
    projectId: ProjectId,
  ): Promise<Result<number, ExternalServiceError>>;
  deleteFile(url: string): Promise<Result<void, ExternalServiceError>>;
}
