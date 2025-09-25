import { v7 as uuidv7 } from "uuid";
import type * as z from "zod";
import type { UserId } from "@/core/domain/user/valueObject";
import { generateUserId } from "@/core/domain/user/valueObject";
import type {
  apiKeyIdSchema,
  deploymentIdSchema,
  projectIdSchema,
  projectSlugSchema,
  templateIdSchema,
} from "./schema";

// =============================================================================
// Value Object Types
// =============================================================================

export type ProjectId = z.infer<typeof projectIdSchema>;
export type TemplateId = z.infer<typeof templateIdSchema>;
export type DeploymentId = z.infer<typeof deploymentIdSchema>;
export type ApiKeyId = z.infer<typeof apiKeyIdSchema>;
export type ProjectSlug = z.infer<typeof projectSlugSchema>;

// Re-export UserId from user domain for convenience
export type { UserId };

// =============================================================================
// ID Generators
// =============================================================================

export function generateProjectId(): ProjectId {
  return uuidv7() as ProjectId;
}

// Re-export generateUserId from user domain
export { generateUserId };

export function generateTemplateId(): TemplateId {
  return uuidv7() as TemplateId;
}

export function generateDeploymentId(): DeploymentId {
  return uuidv7() as DeploymentId;
}

export function generateApiKeyId(): ApiKeyId {
  return uuidv7() as ApiKeyId;
}

// =============================================================================
// Project Slug Operations
// =============================================================================

export function generateProjectSlugFromName(name: string): ProjectSlug {
  // Convert to lowercase and replace spaces with hyphens
  const baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Remove invalid characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single
    .replace(/^-|-$/g, ""); // Remove leading/trailing hyphens

  // Add timestamp suffix to ensure uniqueness
  const timestamp = Date.now().toString(36).slice(-4);
  const slug = `${baseSlug}-${timestamp}`.slice(0, 100);

  return slug as ProjectSlug;
}

export function isValidProjectSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug) && slug.length >= 1 && slug.length <= 100;
}

// =============================================================================
// API Key Operations
// =============================================================================

export function generateApiKey(): string {
  // Generate a secure API key with prefix
  const prefix = "sk_";
  const buffer = new Uint8Array(32);
  crypto.getRandomValues(buffer);
  const randomPart = Array.from(buffer, (byte) =>
    byte.toString(36).padStart(2, "0"),
  ).join("");

  return `${prefix}${randomPart}`;
}

export function hashApiKey(key: string): string {
  // In a real implementation, this would use a proper cryptographic hash
  // For now, using a simple approach - should be replaced with bcrypt or similar
  return `hashed_${key}`;
}

export function maskApiKey(key: string): string {
  if (key.length < 8) return "***";
  return `${key.slice(0, 8)}***${key.slice(-4)}`;
}

export function isValidApiKeyFormat(key: string): boolean {
  return /^sk_[a-z0-9]+$/.test(key) && key.length >= 40;
}

// =============================================================================
// URL Generators
// =============================================================================

export function generateProjectUrl(
  slug: ProjectSlug,
  customDomain?: string,
): string {
  if (customDomain) {
    return `https://${customDomain}`;
  }

  const baseDomain = process.env.BASE_DOMAIN || "localhost:3000";
  return `https://${slug}.${baseDomain}`;
}

export function generatePreviewUrl(projectId: ProjectId): string {
  const baseDomain = process.env.BASE_DOMAIN || "localhost:3000";
  return `https://preview-${projectId.slice(0, 8)}.${baseDomain}`;
}

export function generateDeploymentUrl(
  deploymentId: DeploymentId,
  environment: "production" | "preview" | "development" = "preview",
): string {
  const baseDomain = process.env.BASE_DOMAIN || "localhost:3000";
  return `https://${environment}-${deploymentId.slice(0, 8)}.${baseDomain}`;
}

// =============================================================================
// Resource Usage Calculations
// =============================================================================

export function calculateStorageUsagePercentage(
  used: number,
  limit: number,
): number {
  if (limit === 0) return 0;
  return Math.min(100, Math.round((used / limit) * 100));
}

export function isQuotaExceeded(used: number, limit: number): boolean {
  return used >= limit;
}

export function getRemainingQuota(used: number, limit: number): number {
  return Math.max(0, limit - used);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const formattedSize = (bytes / 1024 ** i).toFixed(2);

  return `${formattedSize} ${sizes[i]}`;
}

export function formatBandwidth(
  bytes: number,
  period: "daily" | "monthly" | "yearly" = "monthly",
): string {
  const formattedSize = formatBytes(bytes);
  return `${formattedSize}/${period}`;
}

// =============================================================================
// Validation Helpers
// =============================================================================

export function isValidCustomDomain(domain: string): boolean {
  const domainRegex =
    /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return domainRegex.test(domain) && domain.length <= 253;
}

export function isValidSubdomain(subdomain: string): boolean {
  const subdomainRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
  return subdomainRegex.test(subdomain) && subdomain.length <= 63;
}

export function isValidProjectName(name: string): boolean {
  return (
    name.length >= 1 && name.length <= 100 && /^[a-zA-Z0-9\s\-_]+$/.test(name)
  );
}

// =============================================================================
// Analytics Helpers
// =============================================================================

export function calculateBounceRate(sessions: number, bounces: number): number {
  if (sessions === 0) return 0;
  return Math.round((bounces / sessions) * 100) / 100;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${Math.round(seconds / 3600)}h`;
}

export function generateAnalyticsId(): string {
  return `analytics_${uuidv7()}`;
}
