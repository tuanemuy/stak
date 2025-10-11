import { err, ok } from "neverthrow";
import type { ImageUploadService } from "@/core/domain/imageUpload/ports/imageUploadService";
import type {
  ImageUrl,
  UploadFile,
  UploadOptions,
} from "@/core/domain/imageUpload/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";

/**
 * Mock implementation of ImageUploadService for testing
 */
export class MockImageUploadService implements ImageUploadService {
  async upload(file: UploadFile, options: UploadOptions) {
    // Validate file size
    if (file.size > options.maxSize) {
      return err(
        new ExternalServiceError(
          "mock-image-upload",
          `File size exceeds maximum allowed size of ${options.maxSize} bytes`,
        ),
      );
    }

    // Validate file format
    if (!options.allowedFormats.includes(file.mimetype)) {
      return err(
        new ExternalServiceError(
          "mock-image-upload",
          `File format ${file.mimetype} is not allowed`,
        ),
      );
    }

    // Mock implementation - return a fake URL
    return ok(
      `https://example.com/${options.type}/${file.originalName}` as ImageUrl,
    );
  }

  async delete(_url: ImageUrl) {
    // Mock implementation - just return success
    return ok(undefined);
  }

  async deleteByProject(_projectId: string) {
    // Mock implementation - just return success
    return ok(undefined);
  }
}
