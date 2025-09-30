import { v7 as uuidv7 } from "uuid";
import * as z from "zod";

// ProjectId
export const projectIdSchema = z.string().uuid().brand<"ProjectId">();
export type ProjectId = z.infer<typeof projectIdSchema>;

export function generateProjectId(): ProjectId {
  return uuidv7() as ProjectId;
}

// ProjectName
export const projectNameSchema = z
  .string()
  .min(1)
  .max(100)
  .brand<"ProjectName">();
export type ProjectName = z.infer<typeof projectNameSchema>;

// ProjectDescription
export const projectDescriptionSchema = z
  .string()
  .max(500)
  .brand<"ProjectDescription">();
export type ProjectDescription = z.infer<typeof projectDescriptionSchema>;

// ProjectStatus
export const projectStatusSchema = z.enum(["draft", "published", "archived"]);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

// ProjectTitle
export const projectTitleSchema = z.string().max(100).brand<"ProjectTitle">();
export type ProjectTitle = z.infer<typeof projectTitleSchema>;

// ThumbnailUrl
export const thumbnailUrlSchema = z
  .string()
  .url()
  .startsWith("https://")
  .brand<"ThumbnailUrl">();
export type ThumbnailUrl = z.infer<typeof thumbnailUrlSchema>;

// FaviconUrl
export const faviconUrlSchema = z
  .string()
  .url()
  .startsWith("https://")
  .brand<"FaviconUrl">();
export type FaviconUrl = z.infer<typeof faviconUrlSchema>;

// SEOWarning
export type SEOWarning = {
  field: string;
  message: string;
};

// UpdatePublishStatusResult
export type UpdatePublishStatusResult = {
  warnings: SEOWarning[];
};
