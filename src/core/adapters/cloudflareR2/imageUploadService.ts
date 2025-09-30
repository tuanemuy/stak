import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { err, ok, type Result } from "neverthrow";
import { v7 as uuidv7 } from "uuid";
import type { ImageUploadService } from "@/core/domain/imageUpload/ports/imageUploadService";
import type {
  ImageUrl,
  UploadFile,
  UploadOptions,
} from "@/core/domain/imageUpload/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";

export type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
};

// Magic number signatures for image file types
const IMAGE_SIGNATURES = {
  "image/jpeg": [
    [0xff, 0xd8, 0xff], // JPEG
  ],
  "image/png": [
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], // PNG
  ],
  "image/webp": [
    // WEBP files start with "RIFF" (0x52 0x49 0x46 0x46) at bytes 0-3
    // and "WEBP" (0x57 0x45 0x42 0x50) at bytes 8-11
    [0x52, 0x49, 0x46, 0x46], // Check first 4 bytes for "RIFF"
  ],
  "image/x-icon": [
    [0x00, 0x00, 0x01, 0x00], // ICO
  ],
  "image/vnd.microsoft.icon": [
    [0x00, 0x00, 0x01, 0x00], // ICO
  ],
  "image/svg+xml": [
    [0x3c, 0x3f, 0x78, 0x6d], // <?xml
    [0x3c, 0x73, 0x76, 0x67], // <svg
  ],
} as const;

const MIMETYPE_TO_EXTENSION = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
  "image/svg+xml": "svg",
} as const;

export class CloudflareR2ImageUploadService implements ImageUploadService {
  private client: S3Client;
  private bucketName: string;
  private publicUrl: string;

  constructor(config: R2Config) {
    this.client = new S3Client({
      region: "auto",
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
    this.bucketName = config.bucketName;
    this.publicUrl = config.publicUrl;
  }

  async upload(
    file: UploadFile,
    options: UploadOptions,
  ): Promise<Result<ImageUrl, ExternalServiceError>> {
    try {
      // Validate file size
      if (file.size > options.maxSize) {
        return err(
          new ExternalServiceError(
            "cloudflare-r2",
            `File size exceeds maximum allowed size of ${options.maxSize} bytes`,
          ),
        );
      }

      // Validate file format
      if (!options.allowedFormats.includes(file.mimetype)) {
        return err(
          new ExternalServiceError(
            "cloudflare-r2",
            `File format ${file.mimetype} is not allowed`,
          ),
        );
      }

      // Validate file content using magic numbers (security check)
      const magicNumberValid = this.validateMagicNumber(
        file.buffer,
        file.mimetype,
      );
      if (!magicNumberValid) {
        return err(
          new ExternalServiceError(
            "cloudflare-r2",
            `File content does not match declared MIME type ${file.mimetype}`,
          ),
        );
      }

      // Generate file extension from MIME type (not from user input)
      const extension = this.getExtensionFromMimeType(file.mimetype);

      // Generate unique key (sanitized, no user input)
      const key = this.generateKey(options, extension);

      // Upload to R2
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucketName,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
          Metadata: {
            type: options.type,
            ...(options.userId && { userId: options.userId }),
            ...(options.projectId && { projectId: options.projectId }),
          },
        }),
      );

      const imageUrl = `${this.publicUrl}/${key}`;
      return ok(imageUrl as ImageUrl);
    } catch (error) {
      return err(
        new ExternalServiceError(
          "cloudflare-r2",
          "Failed to upload image",
          error,
        ),
      );
    }
  }

  async delete(
    imageUrl: ImageUrl,
  ): Promise<Result<void, ExternalServiceError>> {
    try {
      const key = this.extractKeyFromUrl(imageUrl);

      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: key,
        }),
      );

      return ok(undefined);
    } catch (error) {
      return err(
        new ExternalServiceError(
          "cloudflare-r2",
          "Failed to delete image",
          error,
        ),
      );
    }
  }

  async deleteByProject(
    projectId: string,
  ): Promise<Result<void, ExternalServiceError>> {
    try {
      // List all objects with the project prefix
      const prefix = `projects/${projectId}/`;
      const listResult = await this.client.send(
        new ListObjectsV2Command({
          Bucket: this.bucketName,
          Prefix: prefix,
        }),
      );

      if (!listResult.Contents || listResult.Contents.length === 0) {
        return ok(undefined);
      }

      // Delete all objects
      const objectsToDelete = listResult.Contents.map((obj) => ({
        Key: obj.Key ?? "",
      })).filter((obj) => obj.Key !== "");

      await this.client.send(
        new DeleteObjectsCommand({
          Bucket: this.bucketName,
          Delete: {
            Objects: objectsToDelete,
          },
        }),
      );

      return ok(undefined);
    } catch (error) {
      return err(
        new ExternalServiceError(
          "cloudflare-r2",
          "Failed to delete images by project",
          error,
        ),
      );
    }
  }

  private generateKey(options: UploadOptions, extension: string): string {
    const uuid = uuidv7();

    if (options.type === "avatar" && options.userId) {
      return `users/${options.userId}/avatar/${uuid}.${extension}`;
    }

    if (options.type === "favicon" && options.projectId) {
      return `projects/${options.projectId}/favicon/${uuid}.${extension}`;
    }

    if (options.type === "thumbnail") {
      if (options.projectId) {
        return `projects/${options.projectId}/thumbnails/${uuid}.${extension}`;
      }
      if (options.userId) {
        return `users/${options.userId}/thumbnails/${uuid}.${extension}`;
      }
    }

    // Default fallback
    return `uploads/${uuid}.${extension}`;
  }

  private extractKeyFromUrl(imageUrl: ImageUrl): string {
    // Extract key from full URL
    // Example: https://example.com/users/123/avatar/uuid.jpg -> users/123/avatar/uuid.jpg
    const url = new URL(imageUrl);
    return url.pathname.slice(1); // Remove leading slash
  }

  private validateMagicNumber(buffer: Buffer, mimetype: string): boolean {
    const signatures =
      IMAGE_SIGNATURES[mimetype as keyof typeof IMAGE_SIGNATURES];
    if (!signatures) {
      return false;
    }

    // Check if buffer matches any of the signatures
    for (const signature of signatures) {
      let matches = true;
      for (let i = 0; i < signature.length; i++) {
        if (buffer[i] !== signature[i]) {
          matches = false;
          break;
        }
      }

      // For WebP, also check for "WEBP" at bytes 8-11
      if (matches && mimetype === "image/webp") {
        const webpSignature = [0x57, 0x45, 0x42, 0x50]; // "WEBP"
        for (let i = 0; i < webpSignature.length; i++) {
          if (buffer[8 + i] !== webpSignature[i]) {
            matches = false;
            break;
          }
        }
      }

      if (matches) {
        return true;
      }
    }

    return false;
  }

  private getExtensionFromMimeType(mimetype: string): string {
    return (
      MIMETYPE_TO_EXTENSION[mimetype as keyof typeof MIMETYPE_TO_EXTENSION] ||
      "jpg"
    );
  }
}
