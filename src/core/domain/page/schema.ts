import * as z from "zod";
import { projectIdSchema } from "@/core/domain/project/schema";
import { userIdSchema } from "@/core/domain/user/schema";

// =============================================================================
// Basic Value Object Schemas
// =============================================================================

export const pageIdSchema = z.uuid().brand<"PageId">();
export const pageVersionIdSchema = z.uuid().brand<"PageVersionId">();

// Basic field schemas
export const pageNameSchema = z
  .string()
  .min(1, "Page name is required")
  .max(100, "Page name too long")
  .regex(/^[a-zA-Z0-9\s\-_]+$/, "Invalid characters in page name");

export const pagePathSchema = z
  .string()
  .min(1, "Page path is required")
  .max(255, "Page path too long")
  .regex(
    /^\/[a-zA-Z0-9/\-_]*$/,
    "Page path must start with / and contain only valid characters",
  )
  .transform((path) => path.replace(/\/+$/, "")) // Remove trailing slashes except root
  .refine(
    (path) => path === "/" || !path.endsWith("/"),
    "Path cannot end with /",
  )
  .brand<"PagePath">();

export const pageDescriptionSchema = z
  .string()
  .max(500, "Description too long")
  .nullish();

// Enum schemas
export const pageStatusSchema = z.enum([
  "draft",
  "published",
  "archived",
  "suspended",
]);

export const pageTypeSchema = z.enum([
  "page",
  "blog_post",
  "landing_page",
  "404",
  "layout",
]);

// =============================================================================
// Configuration Schemas
// =============================================================================

// SEO configuration
export const pageSeoConfigSchema = z.object({
  title: z.string().max(120).nullish(),
  description: z.string().max(300).nullish(),
  keywords: z.array(z.string().trim().min(1)).max(10).default([]),
  ogImage: z.string().url().nullish(),
  ogTitle: z.string().max(120).nullish(),
  ogDescription: z.string().max(300).nullish(),
  canonicalUrl: z.string().url().nullish(),
  robots: z.string().default("index, follow"),
  structuredData: z.record(z.string(), z.unknown()).nullish(),
});

// Route configuration
export const pageRouteConfigSchema = z.object({
  path: pagePathSchema,
  redirects: z.array(pagePathSchema).default([]),
  isHomePage: z.boolean().default(false),
  isNotFoundPage: z.boolean().default(false),
  requiresAuth: z.boolean().default(false),
  allowedRoles: z.array(z.string()).default([]),
});

// Content configuration
export const pageContentConfigSchema = z.object({
  layout: z.string().nullish(),
  template: z.string().nullish(),
  cssClasses: z.array(z.string()).default([]),
  customStyles: z.string().nullish(),
  customScripts: z.string().nullish(),
  allowComments: z.boolean().default(false),
  enableTracking: z.boolean().default(true),
});

// Publication configuration
export const pagePublicationConfigSchema = z.object({
  publishedAt: z.date().nullish(),
  scheduledPublishAt: z.date().nullish(),
  expiresAt: z.date().nullish(),
  autoPublish: z.boolean().default(false),
  requiresApproval: z.boolean().default(false),
  approvedBy: userIdSchema.nullish(),
  approvedAt: z.date().nullish(),
});

// Page configuration (combined)
export const pageConfigSchema = z.object({
  seo: pageSeoConfigSchema.optional(),
  route: pageRouteConfigSchema.optional(),
  content: pageContentConfigSchema.optional(),
  publication: pagePublicationConfigSchema.optional(),
  isLocked: z.boolean().default(false),
  lockReason: z.string().nullish(),
  tags: z.array(z.string().trim().min(1)).default([]),
  categories: z.array(z.string().trim().min(1)).default([]),
});

// =============================================================================
// Related Entity Schemas
// =============================================================================

// Page version
export const pageVersionSchema = z.object({
  id: pageVersionIdSchema,
  pageId: pageIdSchema,
  versionNumber: z.number().int().positive(),
  title: z.string().max(200),
  content: z.record(z.string(), z.unknown()), // JSON content
  metadata: z
    .object({
      wordCount: z.number().int().nonnegative().default(0),
      characterCount: z.number().int().nonnegative().default(0),
      estimatedReadTime: z.number().int().nonnegative().default(0),
      lastEditedBy: userIdSchema.nullish(),
      editReason: z.string().nullish(),
      checksum: z.string().nullish(),
    })
    .default({
      wordCount: 0,
      characterCount: 0,
      estimatedReadTime: 0,
      lastEditedBy: null,
      editReason: null,
      checksum: null,
    }),
  publishedAt: z.date().nullish(),
  isPublished: z.boolean().default(false),
  createdBy: userIdSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Page hierarchy node for tree representation
export const pageNodeSchema = z.object({
  id: pageIdSchema,
  name: pageNameSchema,
  path: pagePathSchema,
  status: pageStatusSchema,
  type: pageTypeSchema,
  parentId: pageIdSchema.nullish(),
  order: z.number().int().nonnegative().default(0),
  level: z.number().int().nonnegative().default(0),
  hasChildren: z.boolean().default(false),
  childCount: z.number().int().nonnegative().default(0),
  isHomePage: z.boolean().default(false),
  isNotFoundPage: z.boolean().default(false),
  publishedAt: z.date().nullish(),
  updatedAt: z.date(),
});

// Page activity log
export const pageActivitySchema = z.object({
  id: z.uuid(),
  pageId: pageIdSchema,
  userId: userIdSchema,
  action: z.enum([
    "created",
    "updated",
    "published",
    "unpublished",
    "archived",
    "restored",
    "deleted",
    "moved",
    "duplicated",
    "version_created",
    "version_restored",
    "seo_updated",
    "route_updated",
    "template_applied",
  ]),
  details: z.record(z.string(), z.unknown()).default({}),
  metadata: z
    .object({
      ip: z.string().nullish(),
      userAgent: z.string().nullish(),
      source: z.enum(["web", "api", "cli", "webhook"]).default("web"),
      versionId: pageVersionIdSchema.nullish(),
      previousValue: z.unknown().nullish(),
      newValue: z.unknown().nullish(),
    })
    .default({
      source: "web" as const,
      userAgent: null,
      ip: null,
      versionId: null,
      previousValue: null,
      newValue: null,
    }),
  createdAt: z.date(),
});

// Page analytics
export const pageAnalyticsSchema = z.object({
  id: z.uuid(),
  pageId: pageIdSchema,
  period: z.enum(["hour", "day", "month", "year"]),
  timestamp: z.date(),
  pageViews: z.number().int().nonnegative().default(0),
  uniqueVisitors: z.number().int().nonnegative().default(0),
  averageTimeOnPage: z.number().int().nonnegative().nullish(),
  bounceRate: z.number().min(0).max(1).nullish(),
  exitRate: z.number().min(0).max(1).nullish(),
  entrances: z.number().int().nonnegative().default(0),
  exits: z.number().int().nonnegative().default(0),
  referrers: z
    .array(
      z.object({
        source: z.string(),
        count: z.number().int().nonnegative(),
      }),
    )
    .default([]),
  searchQueries: z
    .array(
      z.object({
        query: z.string(),
        count: z.number().int().nonnegative(),
      }),
    )
    .default([]),
  deviceTypes: z
    .array(
      z.object({
        type: z.string(),
        count: z.number().int().nonnegative(),
      }),
    )
    .default([]),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// =============================================================================
// Main Entity Schemas
// =============================================================================

// Core page entity
export const pageSchema = z.object({
  id: pageIdSchema,
  projectId: projectIdSchema,
  name: pageNameSchema,
  description: pageDescriptionSchema,
  path: pagePathSchema,
  status: pageStatusSchema,
  type: pageTypeSchema,
  parentId: pageIdSchema.nullish(),
  order: z.number().int().nonnegative().default(0),
  config: pageConfigSchema.optional(),
  content: z.record(z.string(), z.unknown()).nullish(), // Current published content
  currentVersionId: pageVersionIdSchema.nullish(),
  publishedVersionId: pageVersionIdSchema.nullish(),
  thumbnailUrl: z.string().url().nullish(),
  lastPublishedAt: z.date().nullish(),
  lastActivityAt: z.date().nullish(),
  viewCount: z.number().int().nonnegative().default(0),
  isDeleted: z.boolean().default(false),
  deletedAt: z.date().nullish(),
  deletedBy: userIdSchema.nullish(),
  createdBy: userIdSchema,
  updatedBy: userIdSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

// =============================================================================
// Request/Response DTOs
// =============================================================================

// Create page params
export const createPageParamsSchema = z.object({
  name: pageNameSchema,
  description: pageDescriptionSchema.optional(),
  path: pagePathSchema,
  type: pageTypeSchema.default("page"),
  parentId: pageIdSchema.nullish(),
  templateId: z.string().nullish(),
  content: z.record(z.string(), z.unknown()).optional(),
  config: pageConfigSchema.partial().optional(),
});

// Update page params
export const updatePageParamsSchema = z.object({
  name: pageNameSchema.optional(),
  description: pageDescriptionSchema.optional(),
  path: pagePathSchema.optional(),
  type: pageTypeSchema.optional(),
  parentId: pageIdSchema.nullish(),
  order: z.number().int().nonnegative().optional(),
  config: pageConfigSchema.partial().optional(),
  thumbnailUrl: z.string().url().nullish(),
});

// Update page content params
export const updatePageContentParamsSchema = z.object({
  content: z.record(z.string(), z.unknown()),
  title: z.string().max(200).optional(),
  reason: z.string().max(255).optional(),
  autoPublish: z.boolean().default(false),
});

// Update page hierarchy params
export const updatePageHierarchyParamsSchema = z.object({
  parentId: pageIdSchema.nullish(),
  order: z.number().int().nonnegative().optional(),
  updateChildren: z.boolean().default(true),
});

// Duplicate page params
export const duplicatePageParamsSchema = z.object({
  sourcePageId: pageIdSchema,
  newName: pageNameSchema,
  newPath: pagePathSchema,
  copyContent: z.boolean().default(true),
  copyVersionHistory: z.boolean().default(false),
  copyAnalytics: z.boolean().default(false),
});

// Apply template params
export const applyTemplateParamsSchema = z.object({
  templateId: z.string(),
  preserveContent: z.boolean().default(false),
  mergeConfig: z.boolean().default(true),
});

// Bulk update params
export const bulkUpdatePagesParamsSchema = z.object({
  pageIds: z.array(pageIdSchema).min(1),
  updates: updatePageParamsSchema,
  reason: z.string().max(255).optional(),
});

// Reorder pages params
export const reorderPagesParamsSchema = z.object({
  pageOrders: z
    .array(
      z.object({
        pageId: pageIdSchema,
        order: z.number().int().nonnegative(),
        parentId: pageIdSchema.nullish(),
      }),
    )
    .min(1),
});

// Page filter
export const pageFilterSchema = z.object({
  status: z.array(pageStatusSchema).optional(),
  type: z.array(pageTypeSchema).optional(),
  parentId: pageIdSchema.nullish(),
  hasParent: z.boolean().optional(),
  isHomePage: z.boolean().optional(),
  isNotFoundPage: z.boolean().optional(),
  search: z.string().trim().min(1).optional(),
  tags: z.array(z.string()).optional(),
  categories: z.array(z.string()).optional(),
  hasContent: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  publishedAfter: z.date().optional(),
  publishedBefore: z.date().optional(),
  createdAfter: z.date().optional(),
  createdBefore: z.date().optional(),
  updatedAfter: z.date().optional(),
  updatedBefore: z.date().optional(),
  createdBy: userIdSchema.optional(),
  updatedBy: userIdSchema.optional(),
});

// Page sort
export const pageSortSchema = z.object({
  field: z.enum([
    "name",
    "path",
    "order",
    "status",
    "type",
    "createdAt",
    "updatedAt",
    "lastPublishedAt",
    "lastActivityAt",
    "viewCount",
  ]),
  order: z.enum(["asc", "desc"]).default("asc"),
});

// Pagination
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  cursor: z.string().nullish(),
});

// List pages params
export const listPagesParamsSchema = z.object({
  filter: pageFilterSchema.optional(),
  sort: pageSortSchema.optional(),
  pagination: paginationSchema.optional(),
  includeContent: z.boolean().default(false),
  includeVersions: z.boolean().default(false),
});

// Validate path params
export const validatePagePathParamsSchema = z.object({
  path: pagePathSchema,
  excludePageId: pageIdSchema.optional(),
});

// Create page version params
export const createPageVersionParamsSchema = z.object({
  title: z.string().max(200).optional(),
  content: z.record(z.string(), z.unknown()),
  reason: z.string().max(255).optional(),
  autoPublish: z.boolean().default(false),
});

// Restore page version params
export const restorePageVersionParamsSchema = z.object({
  versionId: pageVersionIdSchema,
  reason: z.string().max(255).optional(),
  createNewVersion: z.boolean().default(true),
});

// =============================================================================
// Type Exports
// =============================================================================

export type PageFilter = z.infer<typeof pageFilterSchema>;
export type PageSort = z.infer<typeof pageSortSchema>;
export type Pagination = z.infer<typeof paginationSchema>;
export type PageSeoConfig = z.infer<typeof pageSeoConfigSchema>;
export type PageRouteConfig = z.infer<typeof pageRouteConfigSchema>;
export type PageContentConfig = z.infer<typeof pageContentConfigSchema>;
export type PagePublicationConfig = z.infer<typeof pagePublicationConfigSchema>;
export type PageConfig = z.infer<typeof pageConfigSchema>;
