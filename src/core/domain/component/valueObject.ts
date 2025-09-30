import { v7 as uuidv7 } from "uuid";
import * as z from "zod";

// ComponentId
export const componentIdSchema = z.string().uuid().brand<"ComponentId">();
export type ComponentId = z.infer<typeof componentIdSchema>;

export function generateComponentId(): ComponentId {
  return uuidv7() as ComponentId;
}

// ComponentName
export const componentNameSchema = z
  .string()
  .min(1)
  .max(100)
  .brand<"ComponentName">();
export type ComponentName = z.infer<typeof componentNameSchema>;

export function createComponentName(value: string): ComponentName {
  return componentNameSchema.parse(value);
}

// ComponentDescription
export const componentDescriptionSchema = z
  .string()
  .max(500)
  .brand<"ComponentDescription">();
export type ComponentDescription = z.infer<typeof componentDescriptionSchema>;

// ComponentCategory
export const componentCategorySchema = z.enum([
  "layout",
  "navigation",
  "content",
  "form",
  "media",
  "other",
]);
export type ComponentCategory = z.infer<typeof componentCategorySchema>;

// ComponentTag
export const componentTagSchema = z
  .string()
  .min(1)
  .max(50)
  .regex(
    /^[a-z0-9-]+$/,
    "Tag must contain only lowercase letters, numbers, and hyphens",
  )
  .brand<"ComponentTag">();
export type ComponentTag = z.infer<typeof componentTagSchema>;

export const componentTagsSchema = z.array(componentTagSchema).max(10);

// ComponentStatus
export const componentStatusSchema = z.enum(["draft", "public", "archived"]);
export type ComponentStatus = z.infer<typeof componentStatusSchema>;

// ThumbnailUrl
export const thumbnailUrlSchema = z
  .string()
  .url()
  .startsWith("https://")
  .brand<"ThumbnailUrl">();
export type ThumbnailUrl = z.infer<typeof thumbnailUrlSchema>;

export function createThumbnailUrl(value: string): ThumbnailUrl {
  return thumbnailUrlSchema.parse(value);
}

// ComponentVersionId
export const componentVersionIdSchema = z
  .string()
  .uuid()
  .brand<"ComponentVersionId">();
export type ComponentVersionId = z.infer<typeof componentVersionIdSchema>;

export function generateComponentVersionId(): ComponentVersionId {
  return uuidv7() as ComponentVersionId;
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
