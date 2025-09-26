import { v7 as uuidv7 } from "uuid";
import * as z from "zod";

export const componentIdSchema = z.string().uuid().brand<"ComponentId">();
export type ComponentId = z.infer<typeof componentIdSchema>;

export function generateComponentId(): ComponentId {
  return uuidv7() as ComponentId;
}

export const versionIdSchema = z.string().uuid().brand<"VersionId">();
export type VersionId = z.infer<typeof versionIdSchema>;

export function generateVersionId(): VersionId {
  return uuidv7() as VersionId;
}

export const componentNameSchema = z
  .string()
  .min(1)
  .max(50)
  .regex(/^[a-zA-Z0-9-]+$/)
  .brand<"ComponentName">();
export type ComponentName = z.infer<typeof componentNameSchema>;

export enum ComponentCategory {
  LAYOUT = "layout",
  NAVIGATION = "navigation",
  CONTENT = "content",
  FORM = "form",
  MEDIA = "media",
  ECOMMERCE = "ecommerce",
  SOCIAL = "social",
  CUSTOM = "custom",
}

export const componentCategorySchema = z.nativeEnum(ComponentCategory);

export enum ComponentVisibility {
  PRIVATE = "private",
  PUBLIC = "public",
  MARKETPLACE = "marketplace",
}

export const componentVisibilitySchema = z.nativeEnum(ComponentVisibility);

export enum PropertyType {
  STRING = "string",
  NUMBER = "number",
  BOOLEAN = "boolean",
  COLOR = "color",
  URL = "url",
  SELECT = "select",
  ARRAY = "array",
  OBJECT = "object",
}

export const propertyTypeSchema = z.nativeEnum(PropertyType);

export const propertyValidationSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  pattern: z.string().optional(),
  options: z.array(z.any()).optional(),
});
export type PropertyValidation = z.infer<typeof propertyValidationSchema>;

export const propertyDefinitionSchema = z.object({
  name: z.string().min(1),
  type: propertyTypeSchema,
  default: z.any().optional(),
  required: z.boolean().optional(),
  validation: propertyValidationSchema.optional(),
  label: z.string().optional(),
  description: z.string().optional(),
  group: z.string().optional(),
});
export type PropertyDefinition = z.infer<typeof propertyDefinitionSchema>;

export const styleDefinitionSchema = z.object({
  name: z.string().min(1),
  cssProperties: z.array(z.string()),
  responsive: z.boolean().optional(),
});
export type StyleDefinition = z.infer<typeof styleDefinitionSchema>;

export const eventDefinitionSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});
export type EventDefinition = z.infer<typeof eventDefinitionSchema>;

export const slotDefinitionSchema = z.object({
  name: z.string().min(1),
  accepts: z.array(componentCategorySchema).optional(),
  multiple: z.boolean().optional(),
});
export type SlotDefinition = z.infer<typeof slotDefinitionSchema>;

export const componentStructureSchema: z.ZodType<ComponentStructure> = z.object(
  {
    tagName: z.string(),
    children: z.lazy(() => z.array(componentStructureSchema)).optional(),
    attributes: z.record(z.string(), z.any()).optional(),
  },
);

export type ComponentStructure = {
  tagName: string;
  children?: ComponentStructure[];
  attributes?: Record<string, any>;
};

export const componentSchemaSchema = z.object({
  type: z.enum(["basic", "composite"]),
  structure: componentStructureSchema,
  properties: z.array(propertyDefinitionSchema),
  styles: z.array(styleDefinitionSchema),
  events: z.array(eventDefinitionSchema).optional(),
  slots: z.array(slotDefinitionSchema).optional(),
});
export type ComponentSchema = z.infer<typeof componentSchemaSchema>;

export const componentPropsSchema = z.record(z.string(), z.any());
export type ComponentProps = z.infer<typeof componentPropsSchema>;

export const semanticVersionSchema = z.object({
  major: z.number().nonnegative(),
  minor: z.number().nonnegative(),
  patch: z.number().nonnegative(),
});
export type SemanticVersion = z.infer<typeof semanticVersionSchema>;

export function createSemanticVersion(
  major: number,
  minor: number,
  patch: number,
): SemanticVersion {
  return { major, minor, patch };
}

export function semanticVersionToString(version: SemanticVersion): string {
  return `${version.major}.${version.minor}.${version.patch}`;
}

export function parseSemanticVersion(
  versionString: string,
): SemanticVersion | null {
  const match = versionString.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) return null;

  return {
    major: Number.parseInt(match[1], 10),
    minor: Number.parseInt(match[2], 10),
    patch: Number.parseInt(match[3], 10),
  };
}

export function isVersionCompatible(
  current: SemanticVersion,
  required: SemanticVersion,
): boolean {
  if (current.major !== required.major) return false;
  if (current.minor < required.minor) return false;
  if (current.minor === required.minor && current.patch < required.patch)
    return false;
  return true;
}

export const searchCriteriaSchema = z.object({
  query: z.string().optional(),
  category: componentCategorySchema.optional(),
  author: z.string().uuid().optional(),
  visibility: componentVisibilitySchema.optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().positive().optional(),
  offset: z.number().nonnegative().optional(),
});
export type SearchCriteria = z.infer<typeof searchCriteriaSchema>;

export const searchFacetsSchema = z.object({
  categories: z.record(z.string(), z.number()),
  tags: z.record(z.string(), z.number()),
  authors: z.record(z.string(), z.number()),
});
export type SearchFacets = z.infer<typeof searchFacetsSchema>;

export const validationErrorSchema = z.object({
  path: z.string(),
  message: z.string(),
});
export type ValidationError = z.infer<typeof validationErrorSchema>;

export const validationResultSchema = z.object({
  valid: z.boolean(),
  errors: z.array(validationErrorSchema).optional(),
});
export type ValidationResult = z.infer<typeof validationResultSchema>;

export const testCaseSchema = z.object({
  name: z.string(),
  props: componentPropsSchema,
  expectedOutput: z.string().optional(),
});
export type TestCase = z.infer<typeof testCaseSchema>;

export const testResultSchema = z.object({
  name: z.string(),
  passed: z.boolean(),
  error: z.string().optional(),
  output: z.string().optional(),
});
export type TestResult = z.infer<typeof testResultSchema>;

export const urlSchema = z.string().url().brand<"Url">();
export type Url = z.infer<typeof urlSchema>;
