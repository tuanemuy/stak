import { v7 as uuidv7 } from "uuid";
import * as z from "zod";

// PageId
export const pageIdSchema = z.string().uuid().brand<"PageId">();
export type PageId = z.infer<typeof pageIdSchema>;

export function generatePageId(): PageId {
  return uuidv7() as PageId;
}

// PageName
export const pageNameSchema = z.string().min(1).max(100).brand<"PageName">();
export type PageName = z.infer<typeof pageNameSchema>;

export function createPageName(value: string): PageName {
  return pageNameSchema.parse(value);
}

// PagePath
export const pagePathSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(
    /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/,
    "Path must start with /, contain only lowercase letters, numbers, and hyphens, and must not end with /",
  )
  .brand<"PagePath">();
export type PagePath = z.infer<typeof pagePathSchema>;

export function createPagePath(value: string): PagePath {
  return pagePathSchema.parse(value);
}

// PageOrder
export const pageOrderSchema = z.number().int().min(0).brand<"PageOrder">();
export type PageOrder = z.infer<typeof pageOrderSchema>;

export function createPageOrder(value: number): PageOrder {
  return pageOrderSchema.parse(value);
}

// PageTitle
export const pageTitleSchema = z.string().max(100).brand<"PageTitle">();
export type PageTitle = z.infer<typeof pageTitleSchema>;

// PageDescription
export const pageDescriptionSchema = z
  .string()
  .max(500)
  .brand<"PageDescription">();
export type PageDescription = z.infer<typeof pageDescriptionSchema>;

// PageThumbnailUrl
export const pageThumbnailUrlSchema = z
  .string()
  .url()
  .startsWith("https://")
  .refine(
    (url) => {
      const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
      return allowedExtensions.some((ext) => url.toLowerCase().endsWith(ext));
    },
    {
      message:
        "Page thumbnail URL must end with .jpg, .jpeg, .png, or .webp extension",
    },
  )
  .brand<"PageThumbnailUrl">();
export type PageThumbnailUrl = z.infer<typeof pageThumbnailUrlSchema>;

// PageVersionId
export const pageVersionIdSchema = z.string().uuid().brand<"PageVersionId">();
export type PageVersionId = z.infer<typeof pageVersionIdSchema>;

export function generatePageVersionId(): PageVersionId {
  return uuidv7() as PageVersionId;
}

// VersionNumber
export const versionNumberSchema = z
  .number()
  .int()
  .positive()
  .brand<"VersionNumber">();
export type VersionNumber = z.infer<typeof versionNumberSchema>;

export function createVersionNumber(value: number): VersionNumber {
  return versionNumberSchema.parse(value);
}

// SaveType
export const saveTypeSchema = z.enum(["auto", "manual"]);
export type SaveType = z.infer<typeof saveTypeSchema>;

// VersionMetadata
export const versionMetadataSchema = z.object({
  saveType: saveTypeSchema,
  description: z.string().optional(),
});
export type VersionMetadata = z.infer<typeof versionMetadataSchema>;
