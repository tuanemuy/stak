import * as z from "zod";
import type { UserId } from "../user/valueObject";

// ImageUrl
export const imageUrlSchema = z
  .string()
  .url()
  .startsWith("https://")
  .brand<"ImageUrl">();
export type ImageUrl = z.infer<typeof imageUrlSchema>;

// ImageType
export const imageTypeSchema = z.enum(["avatar", "favicon", "thumbnail"]);
export type ImageType = z.infer<typeof imageTypeSchema>;

// UploadFile
export type UploadFile = {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalName: string;
};

// UploadOptions
export type UploadOptions = {
  type: ImageType;
  maxSize: number;
  allowedFormats: string[];
  userId?: UserId;
  projectId?: string; // ProjectId from project domain
};

// File size limits (in bytes)
export const FILE_SIZE_LIMITS: Record<ImageType, number> = {
  avatar: 5_242_880, // 5MB
  favicon: 524_288, // 512KB
  thumbnail: 5_242_880, // 5MB (max for project/page OGP images; component thumbnails use 2MB explicitly)
};

// Allowed formats
export const ALLOWED_FORMATS: Record<ImageType, string[]> = {
  avatar: ["image/png", "image/jpeg", "image/webp"],
  favicon: [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/x-icon",
    "image/vnd.microsoft.icon",
    "image/svg+xml",
  ],
  thumbnail: ["image/png", "image/jpeg", "image/webp"],
};
