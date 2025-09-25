import { v7 as uuidv7 } from "uuid";
import type * as z from "zod";
import type { ProjectId } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type {
  pageIdSchema,
  pagePathSchema,
  pageVersionIdSchema,
} from "./schema";

// =============================================================================
// Value Object Types
// =============================================================================

export type PageId = z.infer<typeof pageIdSchema>;
export type PageVersionId = z.infer<typeof pageVersionIdSchema>;
export type PagePath = z.infer<typeof pagePathSchema>;

// Re-export related types for convenience
export type { ProjectId, UserId };

// =============================================================================
// ID Generators
// =============================================================================

export function generatePageId(): PageId {
  return uuidv7() as PageId;
}

export function generatePageVersionId(): PageVersionId {
  return uuidv7() as PageVersionId;
}

// =============================================================================
// Page Path Operations
// =============================================================================

export function normalizePath(inputPath: string): PagePath {
  let path = inputPath;

  // Ensure path starts with /
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }

  // Remove trailing slash except for root
  if (path !== "/" && path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  // Replace multiple slashes with single slash
  path = path.replace(/\/+/g, "/");

  // Convert to lowercase and remove invalid characters
  path = path
    .toLowerCase()
    .replace(/[^a-zA-Z0-9/\-_]/g, "")
    .replace(/\/+/g, "/");

  return path as PagePath;
}

export function generatePathFromName(
  name: string,
  parentPath?: PagePath,
): PagePath {
  // Convert name to URL-friendly format
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Remove invalid characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single
    .replace(/^-|-$/g, ""); // Remove leading/trailing hyphens

  // Build full path
  let fullPath: string;
  if (parentPath && parentPath !== "/") {
    fullPath = `${parentPath}/${slug}`;
  } else {
    fullPath = `/${slug}`;
  }

  return normalizePath(fullPath);
}

export function getPathDepth(path: PagePath): number {
  if (path === "/") return 0;
  return path.split("/").length - 1;
}

export function getParentPath(path: PagePath): PagePath | null {
  if (path === "/") return null;

  const segments = path.split("/");
  segments.pop();

  if (segments.length <= 1) return "/" as PagePath;
  return segments.join("/") as PagePath;
}

export function getPathSegments(path: PagePath): string[] {
  if (path === "/") return [];
  return path.split("/").filter(Boolean);
}

export function isValidPagePath(path: string): boolean {
  if (!path.startsWith("/")) return false;
  if (path.length > 255) return false;

  // Check for valid characters
  if (!/^\/[a-zA-Z0-9/\-_]*$/.test(path)) return false;

  // Check for double slashes (except after protocol)
  if (path.includes("//")) return false;

  // Check that it doesn't end with slash (except root)
  if (path !== "/" && path.endsWith("/")) return false;

  return true;
}

export function isChildPath(
  parentPath: PagePath,
  childPath: PagePath,
): boolean {
  if (parentPath === "/") return childPath !== "/";
  return childPath.startsWith(`${parentPath}/`);
}

export function isDescendantPath(
  ancestorPath: PagePath,
  descendantPath: PagePath,
): boolean {
  return isChildPath(ancestorPath, descendantPath);
}

// =============================================================================
// URL Generators
// =============================================================================

export function generatePageUrl(
  projectSlug: string,
  path: PagePath,
  customDomain?: string,
): string {
  const baseDomain =
    customDomain || process.env.BASE_DOMAIN || "localhost:3000";

  if (customDomain) {
    return `https://${baseDomain}${path}`;
  }

  return `https://${projectSlug}.${baseDomain}${path}`;
}

export function generatePagePreviewUrl(
  projectId: ProjectId,
  pageId: PageId,
): string {
  const baseDomain = process.env.BASE_DOMAIN || "localhost:3000";
  return `https://preview-${projectId.slice(0, 8)}.${baseDomain}/pages/${pageId}`;
}

export function generatePageEditUrl(
  projectId: ProjectId,
  pageId: PageId,
): string {
  const baseDomain = process.env.BASE_DOMAIN || "localhost:3000";
  return `https://app.${baseDomain}/projects/${projectId}/pages/${pageId}/edit`;
}

export function generatePageVersionUrl(
  projectId: ProjectId,
  pageId: PageId,
  versionId: PageVersionId,
): string {
  const baseDomain = process.env.BASE_DOMAIN || "localhost:3000";
  return `https://preview-${projectId.slice(0, 8)}.${baseDomain}/pages/${pageId}/versions/${versionId}`;
}

// =============================================================================
// Content Utilities
// =============================================================================

export function calculateWordCount(content: Record<string, unknown>): number {
  function extractText(obj: unknown): string {
    if (typeof obj === "string") {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(extractText).join(" ");
    }

    if (obj && typeof obj === "object") {
      return Object.values(obj).map(extractText).join(" ");
    }

    return "";
  }

  const text = extractText(content);
  const words = text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  return words.length;
}

export function calculateCharacterCount(
  content: Record<string, unknown>,
): number {
  function extractText(obj: unknown): string {
    if (typeof obj === "string") {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(extractText).join("");
    }

    if (obj && typeof obj === "object") {
      return Object.values(obj).map(extractText).join("");
    }

    return "";
  }

  return extractText(content).length;
}

export function estimateReadingTime(wordCount: number): number {
  // Assume average reading speed of 200 words per minute
  const wordsPerMinute = 200;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export function generateContentChecksum(
  content: Record<string, unknown>,
): string {
  // Simple checksum based on content string
  const contentString = JSON.stringify(content);
  let hash = 0;

  for (let i = 0; i < contentString.length; i++) {
    const char = contentString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  return Math.abs(hash).toString(16);
}

// =============================================================================
// Hierarchy Utilities
// =============================================================================

export function calculatePageLevel(
  _pageId: PageId,
  parentId: PageId | null,
  getAllPages: (
    projectId: ProjectId,
  ) => Array<{ id: PageId; parentId: PageId | null }>,
  projectId: ProjectId,
): number {
  if (!parentId) return 0;

  const pages = getAllPages(projectId);
  const pageMap = new Map(pages.map((p) => [p.id, p.parentId]));

  let level = 0;
  let currentParentId: PageId | null = parentId;

  // Prevent infinite loops in case of circular references
  const visited = new Set<PageId>();

  while (currentParentId && !visited.has(currentParentId)) {
    visited.add(currentParentId);
    level++;
    currentParentId = pageMap.get(currentParentId) ?? null;
  }

  return level;
}

export function hasCircularReference(
  pageId: PageId,
  newParentId: PageId | null,
  getAllPages: (
    projectId: ProjectId,
  ) => Array<{ id: PageId; parentId: PageId | null }>,
  projectId: ProjectId,
): boolean {
  if (!newParentId) return false;
  if (pageId === newParentId) return true;

  const pages = getAllPages(projectId);
  const pageMap = new Map(pages.map((p) => [p.id, p.parentId]));

  let currentId: PageId | null = newParentId;
  const visited = new Set<PageId>();

  while (currentId) {
    if (visited.has(currentId)) return true; // Circular reference detected
    if (currentId === pageId) return true; // Would create circular reference

    visited.add(currentId);
    currentId = pageMap.get(currentId) ?? null;
  }

  return false;
}

export function getMaxOrderInParent(
  parentId: PageId | null,
  getAllPages: (
    projectId: ProjectId,
  ) => Array<{ id: PageId; parentId: PageId | null; order: number }>,
  projectId: ProjectId,
): number {
  const pages = getAllPages(projectId);
  const siblings = pages.filter((p) => p.parentId === parentId);

  if (siblings.length === 0) return 0;
  return Math.max(...siblings.map((p) => p.order));
}

// =============================================================================
// SEO Utilities
// =============================================================================

export function generateMetaTitle(
  pageTitle: string | null | undefined,
  pageName: string,
  projectName?: string,
): string {
  const title = pageTitle || pageName;

  if (projectName && !title.includes(projectName)) {
    return `${title} | ${projectName}`;
  }

  return title;
}

export function generateMetaDescription(
  pageDescription: string | null | undefined,
  content: Record<string, unknown>,
  maxLength = 160,
): string {
  if (pageDescription) {
    return pageDescription.slice(0, maxLength);
  }

  // Extract text from content and create description
  function extractText(obj: unknown): string {
    if (typeof obj === "string") {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(extractText).join(" ");
    }

    if (obj && typeof obj === "object") {
      return Object.values(obj).map(extractText).join(" ");
    }

    return "";
  }

  const text = extractText(content).replace(/\s+/g, " ").trim();
  return text.slice(0, maxLength);
}

export function generateSlugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// =============================================================================
// Analytics Helpers
// =============================================================================

export function calculateBounceRate(sessions: number, bounces: number): number {
  if (sessions === 0) return 0;
  return Math.round((bounces / sessions) * 100) / 100;
}

export function calculateExitRate(pageViews: number, exits: number): number {
  if (pageViews === 0) return 0;
  return Math.round((exits / pageViews) * 100) / 100;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m ${seconds % 60}s`;
  return `${Math.round(seconds / 3600)}h ${Math.round((seconds % 3600) / 60)}m`;
}

// =============================================================================
// Validation Helpers
// =============================================================================

export function isValidPageName(name: string): boolean {
  return (
    name.length >= 1 && name.length <= 100 && /^[a-zA-Z0-9\s\-_]+$/.test(name)
  );
}

export function isReservedPath(path: PagePath): boolean {
  const reservedPaths = [
    "/admin",
    "/api",
    "/app",
    "/assets",
    "/static",
    "/public",
    "/system",
    "/health",
    "/status",
    "/robots.txt",
    "/sitemap.xml",
    "/favicon.ico",
  ];

  const normalizedPath = path.toLowerCase();
  return reservedPaths.some(
    (reserved) =>
      normalizedPath === reserved || normalizedPath.startsWith(`${reserved}/`),
  );
}

export function isValidOrder(order: number): boolean {
  return Number.isInteger(order) && order >= 0;
}
