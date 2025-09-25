import * as z from "zod";
import { userIdSchema } from "@/core/domain/user/schema";

// =============================================================================
// Basic Value Object Schemas
// =============================================================================

export const projectIdSchema = z.uuid().brand<"ProjectId">();
export const templateIdSchema = z.uuid().brand<"TemplateId">();
export const deploymentIdSchema = z.uuid().brand<"DeploymentId">();
export const apiKeyIdSchema = z.uuid().brand<"ApiKeyId">();
export const projectSlugSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9-]+$/, "Invalid slug format")
  .brand<"ProjectSlug">();

// Basic field schemas
export const projectNameSchema = z
  .string()
  .min(1, "Project name is required")
  .max(100, "Project name too long")
  .regex(/^[a-zA-Z0-9\s\-_]+$/, "Invalid characters in project name");

export const projectDescriptionSchema = z
  .string()
  .max(500, "Description too long")
  .nullish();

// Enum schemas
export const projectStatusSchema = z.enum([
  "draft",
  "published",
  "archived",
  "suspended",
]);
export const projectVisibilitySchema = z.enum([
  "public",
  "private",
  "unlisted",
  "password_protected",
]);
export const deploymentStatusSchema = z.enum([
  "pending",
  "building",
  "deploying",
  "success",
  "failed",
  "cancelled",
]);
export const deploymentEnvironmentSchema = z.enum([
  "production",
  "preview",
  "development",
]);

// =============================================================================
// Configuration Schemas
// =============================================================================

// SEO configuration
export const seoConfigSchema = z.object({
  title: z.string().max(120).nullish(),
  description: z.string().max(300).nullish(),
  keywords: z.array(z.string().trim().min(1)).max(10).default([]),
  ogImage: z.string().url().nullish(),
  favicon: z.string().url().nullish(),
  robots: z.string().default("index, follow"),
});

// Domain configuration
export const domainConfigSchema = z.object({
  customDomain: z
    .string()
    .regex(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
    .nullish(),
  subdomain: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .nullish(),
  sslEnabled: z.boolean().default(true),
  redirectWww: z.boolean().default(false),
  forceHttps: z.boolean().default(true),
});

// Analytics configuration
export const analyticsConfigSchema = z.object({
  googleAnalyticsId: z
    .string()
    .regex(/^G-[A-Z0-9]+$/)
    .nullish(),
  googleTagManagerId: z
    .string()
    .regex(/^GTM-[A-Z0-9]+$/)
    .nullish(),
  facebookPixelId: z.string().nullish(),
  enableTracking: z.boolean().default(true),
  anonymizeIp: z.boolean().default(true),
});

// Security configuration
export const securityConfigSchema = z.object({
  passwordProtection: z.string().min(8).nullish(),
  ipWhitelist: z.array(z.string()).default([]),
  allowEmbedding: z.boolean().default(true),
  corsOrigins: z.array(z.string().url()).default([]),
});

// Performance configuration
export const performanceConfigSchema = z.object({
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().int().positive().default(3600),
  compressionEnabled: z.boolean().default(true),
  minifyAssets: z.boolean().default(true),
});

// Project configuration (combined)
export const projectConfigSchema = z.object({
  seo: seoConfigSchema.optional(),
  domain: domainConfigSchema.optional(),
  analytics: analyticsConfigSchema.optional(),
  security: securityConfigSchema.optional(),
  performance: performanceConfigSchema.optional(),
  maintenanceMode: z.boolean().default(false),
  allowIndexing: z.boolean().default(true),
});

// =============================================================================
// Related Entity Schemas
// =============================================================================

// Project deployment
export const projectDeploymentSchema = z.object({
  id: deploymentIdSchema,
  projectId: projectIdSchema,
  environment: deploymentEnvironmentSchema,
  status: deploymentStatusSchema,
  url: z.string().url().nullish(),
  buildId: z.string().nullish(),
  commitSha: z.string().nullish(),
  deployedAt: z.date().nullish(),
  errorMessage: z.string().nullish(),
  buildDuration: z.number().int().nonnegative().nullish(),
  deployDuration: z.number().int().nonnegative().nullish(),
  fileCount: z.number().int().nonnegative().default(0),
  totalSize: z.number().int().nonnegative().default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Project API key
export const projectApiKeySchema = z.object({
  id: apiKeyIdSchema,
  projectId: projectIdSchema,
  name: z.string().min(1).max(100),
  keyHash: z.string().min(1),
  permissions: z.array(z.enum(["read", "write", "admin", "deploy"])).min(1),
  isActive: z.boolean().default(true),
  lastUsedAt: z.date().nullish(),
  lastUsedIp: z.string().nullish(),
  usageCount: z.number().int().nonnegative().default(0),
  rateLimit: z.number().int().positive().default(1000),
  expiresAt: z.date().nullish(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Project activity log
export const projectActivitySchema = z.object({
  id: z.uuid(),
  projectId: projectIdSchema,
  userId: userIdSchema,
  action: z.enum([
    "created",
    "updated",
    "published",
    "unpublished",
    "archived",
    "restored",
    "deleted",
    "deployed",
    "settings_changed",
    "domain_configured",
    "api_key_created",
  ]),
  details: z.record(z.string(), z.unknown()).default({}),
  metadata: z
    .object({
      ip: z.string().nullish(),
      userAgent: z.string().nullish(),
      source: z.enum(["web", "api", "cli", "webhook"]).default("web"),
    })
    .default({
      source: "web" as const,
      userAgent: null,
      ip: null,
    }),
  createdAt: z.date(),
});

// Project analytics
export const projectAnalyticsSchema = z.object({
  id: z.uuid(),
  projectId: projectIdSchema,
  period: z.enum(["hour", "day", "month", "year"]),
  timestamp: z.date(),
  pageViews: z.number().int().nonnegative().default(0),
  uniqueVisitors: z.number().int().nonnegative().default(0),
  bandwidth: z.number().int().nonnegative().default(0),
  bounceRate: z.number().min(0).max(1).nullish(),
  avgSessionDuration: z.number().int().nonnegative().nullish(),
  topPages: z
    .array(
      z.object({
        path: z.string(),
        views: z.number().int().nonnegative(),
      }),
    )
    .default([]),
  referrers: z
    .array(
      z.object({
        source: z.string(),
        count: z.number().int().nonnegative(),
      }),
    )
    .default([]),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Project resource usage
export const projectResourceUsageSchema = z.object({
  id: z.uuid(),
  projectId: projectIdSchema,
  storage: z.object({
    used: z.number().int().nonnegative(),
    limit: z.number().int().nonnegative(),
  }),
  bandwidth: z.object({
    used: z.number().int().nonnegative(),
    limit: z.number().int().nonnegative(),
    period: z.enum(["daily", "monthly", "yearly"]),
  }),
  deployments: z.object({
    used: z.number().int().nonnegative(),
    limit: z.number().int().nonnegative(),
    period: z.enum(["daily", "monthly"]),
  }),
  apiRequests: z.object({
    used: z.number().int().nonnegative(),
    limit: z.number().int().nonnegative(),
    period: z.enum(["hourly", "daily", "monthly"]),
  }),
  lastUpdated: z.date(),
});

// =============================================================================
// Main Entity Schemas
// =============================================================================

// Core project entity
export const projectSchema = z.object({
  id: projectIdSchema,
  userId: userIdSchema,
  name: projectNameSchema,
  description: projectDescriptionSchema,
  slug: projectSlugSchema,
  status: projectStatusSchema,
  visibility: projectVisibilitySchema,
  config: projectConfigSchema.optional(),
  templateId: templateIdSchema.nullish(),
  thumbnailUrl: z.string().url().nullish(),
  favicon: z.string().url().nullish(),
  lastPublishedAt: z.date().nullish(),
  lastActivityAt: z.date().nullish(),
  isArchived: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish(),
});

// =============================================================================
// Request/Response DTOs
// =============================================================================

// Create project params
export const createProjectParamsSchema = z.object({
  name: projectNameSchema,
  description: projectDescriptionSchema.optional(),
  visibility: projectVisibilitySchema.default("private"),
  templateId: templateIdSchema.nullish(),
});

// Update project params
export const updateProjectParamsSchema = z.object({
  name: projectNameSchema.optional(),
  description: projectDescriptionSchema.optional(),
  visibility: projectVisibilitySchema.optional(),
  config: projectConfigSchema.partial().optional(),
  thumbnailUrl: z.string().url().nullish(),
});

// Deploy project params
export const deployProjectParamsSchema = z.object({
  environment: deploymentEnvironmentSchema.default("production"),
  clearCache: z.boolean().default(true),
  buildCommand: z.string().nullish(),
  outputDirectory: z.string().default("dist"),
  environmentVariables: z.record(z.string(), z.string()).default({}),
});

// Create API key params
export const createApiKeyParamsSchema = z.object({
  name: z.string().min(1).max(100),
  permissions: z.array(z.enum(["read", "write", "admin", "deploy"])).min(1),
  expiresAt: z.date().nullish(),
  rateLimit: z.number().int().positive().default(1000),
});

// Update project config params
export const updateProjectConfigParamsSchema = z.object({
  seo: seoConfigSchema.partial().optional(),
  domain: domainConfigSchema.partial().optional(),
  analytics: analyticsConfigSchema.partial().optional(),
  security: securityConfigSchema.partial().optional(),
  performance: performanceConfigSchema.partial().optional(),
});

// Project filter
export const projectFilterSchema = z.object({
  status: z.array(projectStatusSchema).optional(),
  visibility: z.array(projectVisibilitySchema).optional(),
  templateId: templateIdSchema.nullish(),
  search: z.string().trim().min(1).optional(),
  hasCustomDomain: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  createdAfter: z.date().optional(),
  createdBefore: z.date().optional(),
  updatedAfter: z.date().optional(),
  updatedBefore: z.date().optional(),
});

// Project sort
export const projectSortSchema = z.object({
  field: z.enum([
    "name",
    "createdAt",
    "updatedAt",
    "lastPublishedAt",
    "lastActivityAt",
  ]),
  order: z.enum(["asc", "desc"]).default("desc"),
});

// Pagination
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  cursor: z.string().nullish(),
});

// =============================================================================
// Type Exports
// =============================================================================

export type ProjectFilter = z.infer<typeof projectFilterSchema>;
export type ProjectSort = z.infer<typeof projectSortSchema>;
export type Pagination = z.infer<typeof paginationSchema>;

// List projects params
export const listProjectsParamsSchema = z.object({
  filter: projectFilterSchema.optional(),
  sort: projectSortSchema.optional(),
  pagination: paginationSchema.optional(),
});

// Duplicate project params
export const duplicateProjectParamsSchema = z.object({
  sourceProjectId: projectIdSchema,
  newName: projectNameSchema,
  copyContent: z.boolean().default(true),
  copySettings: z.boolean().default(true),
});

// Create project from template params
export const createProjectFromTemplateParamsSchema = z.object({
  templateId: templateIdSchema,
  projectName: projectNameSchema,
  customizations: z.record(z.string(), z.unknown()).default({}),
});
