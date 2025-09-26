import { v7 as uuidv7 } from "uuid";
import * as z from "zod";
import type { ComponentId } from "../component/valueObject";
import {
  assetTypeSchema,
  componentTreeSchema,
  pageSeoSchema,
  pageStylesSchema,
} from "../page/valueObject";
import type { ProjectId } from "../project/valueObject";
import type { UserId } from "../user/valueObject";

export const templateIdSchema = z.string().uuid().brand<"TemplateId">();
export type TemplateId = z.infer<typeof templateIdSchema>;

export function generateTemplateId(): TemplateId {
  return uuidv7() as TemplateId;
}

export const templateNameSchema = z
  .string()
  .min(1)
  .max(100)
  .brand<"TemplateName">();
export type TemplateName = z.infer<typeof templateNameSchema>;

export enum TemplateCategory {
  BUSINESS = "business",
  PORTFOLIO = "portfolio",
  BLOG = "blog",
  ECOMMERCE = "ecommerce",
  LANDING = "landing",
  PERSONAL = "personal",
  NONPROFIT = "nonprofit",
  EVENT = "event",
  OTHER = "other",
}

export const templateCategorySchema = z.nativeEnum(TemplateCategory);

export enum TemplateVisibility {
  PRIVATE = "private",
  PUBLIC = "public",
  MARKETPLACE = "marketplace",
}

export const templateVisibilitySchema = z.nativeEnum(TemplateVisibility);

export const urlSchema = z.string().url().brand<"Url">();
export type Url = z.infer<typeof urlSchema>;

export const assetReferenceSchema = z.object({
  type: assetTypeSchema,
  url: urlSchema,
  placeholder: z.boolean().optional(),
});
export type AssetReference = z.infer<typeof assetReferenceSchema>;

export const projectSettingsSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  favicon: z.string().url().optional(),
  customDomain: z.string().optional(),
});
export type ProjectSettings = z.infer<typeof projectSettingsSchema>;

export const pageTemplateSchema = z.object({
  name: z.string().min(1),
  path: z.string().regex(/^\/[a-zA-Z0-9\-/]*$/),
  content: componentTreeSchema,
  seo: pageSeoSchema.optional(),
  styles: pageStylesSchema.optional(),
});
export type PageTemplate = z.infer<typeof pageTemplateSchema>;

export const projectStructureSchema = z.object({
  pages: z.array(pageTemplateSchema),
  components: z.array(z.string().uuid()),
  settings: projectSettingsSchema,
  assets: z.array(assetReferenceSchema),
});
export type ProjectStructure = z.infer<typeof projectStructureSchema>;

export const searchCriteriaSchema = z.object({
  query: z.string().optional(),
  category: templateCategorySchema.optional(),
  author: z.string().uuid().optional(),
  visibility: templateVisibilitySchema.optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().positive().optional(),
  offset: z.number().nonnegative().optional(),
});
export type SearchCriteria = z.infer<typeof searchCriteriaSchema>;

export const searchFacetsSchema = z.object({
  categories: z.record(z.string(), z.number()),
  tags: z.record(z.string(), z.number()),
  authors: z.record(z.string(), z.number()),
  visibility: z.record(z.string(), z.number()),
});
export type SearchFacets = z.infer<typeof searchFacetsSchema>;

export const validationResultSchema = z.object({
  valid: z.boolean(),
  errors: z
    .array(
      z.object({
        path: z.string(),
        message: z.string(),
      }),
    )
    .optional(),
});
export type ValidationResult = z.infer<typeof validationResultSchema>;
