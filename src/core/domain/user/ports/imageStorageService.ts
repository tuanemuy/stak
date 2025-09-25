import type { Result } from "neverthrow";
import type { ExternalServiceError } from "../error";

export interface ImageFile {
  buffer: Buffer;
  mimeType: string;
  size: number;
  originalName?: string;
}

export interface ImageUploadResult {
  url: string;
  width: number;
  height: number;
  format: string;
  size: number;
}

export interface ImageResizeOptions {
  width?: number;
  height?: number;
  fit?: "cover" | "contain" | "fill" | "inside" | "outside";
  quality?: number;
}

export interface ImageStorageService {
  /**
   * Upload a profile image and return the URL
   */
  uploadProfileImage(
    userId: string,
    image: ImageFile,
    options?: ImageResizeOptions,
  ): Promise<Result<ImageUploadResult, ExternalServiceError>>;

  /**
   * Delete a profile image
   */
  deleteProfileImage(
    imageUrl: string,
  ): Promise<Result<void, ExternalServiceError>>;

  /**
   * Resize an existing image
   */
  resizeImage(
    imageUrl: string,
    options: ImageResizeOptions,
  ): Promise<Result<ImageUploadResult, ExternalServiceError>>;

  /**
   * Validate image file format and size
   */
  validateImageFile(image: ImageFile): Result<void, ExternalServiceError>;

  /**
   * Generate thumbnails for an image
   */
  generateThumbnails(
    imageUrl: string,
    sizes: Array<{ width: number; height: number }>,
  ): Promise<Result<ImageUploadResult[], ExternalServiceError>>;
}
