import crypto from "crypto";
import { v7 as uuidv7 } from "uuid";
import * as z from "zod";

export const projectIdSchema = z.string().uuid().brand<"ProjectId">();
export type ProjectId = z.infer<typeof projectIdSchema>;

export function generateProjectId(): ProjectId {
  return uuidv7() as ProjectId;
}

export const settingsIdSchema = z.string().uuid().brand<"SettingsId">();
export type SettingsId = z.infer<typeof settingsIdSchema>;

export function generateSettingsId(): SettingsId {
  return uuidv7() as SettingsId;
}

export const domainIdSchema = z.string().uuid().brand<"DomainId">();
export type DomainId = z.infer<typeof domainIdSchema>;

export function generateDomainId(): DomainId {
  return uuidv7() as DomainId;
}

export const historyIdSchema = z.string().uuid().brand<"HistoryId">();
export type HistoryId = z.infer<typeof historyIdSchema>;

export function generateHistoryId(): HistoryId {
  return uuidv7() as HistoryId;
}

export const apiKeyIdSchema = z.string().uuid().brand<"ApiKeyId">();
export type ApiKeyId = z.infer<typeof apiKeyIdSchema>;

export function generateApiKeyId(): ApiKeyId {
  return uuidv7() as ApiKeyId;
}

export const deploymentIdSchema = z.string().uuid().brand<"DeploymentId">();
export type DeploymentId = z.infer<typeof deploymentIdSchema>;

export function generateDeploymentId(): DeploymentId {
  return uuidv7() as DeploymentId;
}

export const templateIdSchema = z.string().uuid().brand<"TemplateId">();
export type TemplateId = z.infer<typeof templateIdSchema>;

export const projectNameSchema = z
  .string()
  .min(1)
  .max(100)
  .brand<"ProjectName">();
export type ProjectName = z.infer<typeof projectNameSchema>;

export enum ProjectStatus {
  ACTIVE = "active",
  ARCHIVED = "archived",
  DELETED = "deleted",
}

export const projectStatusSchema = z.nativeEnum(ProjectStatus);

export enum PublishStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
  UNPUBLISHED = "unpublished",
  DEPLOYING = "deploying",
  FAILED = "failed",
}

export const publishStatusSchema = z.nativeEnum(PublishStatus);

export const seoSettingsSchema = z.object({
  defaultTitle: z.string().max(60).optional(),
  titleTemplate: z.string().max(100).optional(),
  defaultDescription: z.string().max(160).optional(),
  defaultKeywords: z.array(z.string()).optional(),
  ogImage: z.string().url().optional(),
  twitterCard: z.enum(["summary", "summary_large_image"]).optional(),
  robots: z.string().optional(),
});
export type SeoSettings = z.infer<typeof seoSettingsSchema>;

export const customCodeSettingsSchema = z.object({
  headCode: z.string().max(10000).optional(),
  bodyStartCode: z.string().max(10000).optional(),
  bodyEndCode: z.string().max(10000).optional(),
});
export type CustomCodeSettings = z.infer<typeof customCodeSettingsSchema>;

export const analyticsSettingsSchema = z.object({
  googleAnalyticsId: z.string().optional(),
  googleTagManagerId: z.string().optional(),
  facebookPixelId: z.string().optional(),
});
export type AnalyticsSettings = z.infer<typeof analyticsSettingsSchema>;

export const domainNameSchema = z
  .string()
  .regex(/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i)
  .brand<"DomainName">();
export type DomainName = z.infer<typeof domainNameSchema>;

export function createDomainName(value: string): DomainName | null {
  const result = domainNameSchema.safeParse(value.toLowerCase());
  return result.success ? result.data : null;
}

export function getDomainTld(domain: DomainName): string {
  const parts = domain.split(".");
  return parts[parts.length - 1];
}

export function getDomainSubdomains(domain: DomainName): string[] {
  const parts = domain.split(".");
  return parts.slice(0, -2);
}

export enum DomainStatus {
  PENDING = "pending",
  VERIFYING = "verifying",
  VERIFIED = "verified",
  ACTIVE = "active",
  FAILED = "failed",
}

export const domainStatusSchema = z.nativeEnum(DomainStatus);

export enum SslStatus {
  NONE = "none",
  PENDING = "pending",
  PROVISIONING = "provisioning",
  ACTIVE = "active",
  EXPIRED = "expired",
  FAILED = "failed",
}

export const sslStatusSchema = z.nativeEnum(SslStatus);

export enum ProjectAction {
  CREATED = "created",
  UPDATED = "updated",
  PUBLISHED = "published",
  UNPUBLISHED = "unpublished",
  ARCHIVED = "archived",
  RESTORED = "restored",
  DOMAIN_ADDED = "domain_added",
  DOMAIN_VERIFIED = "domain_verified",
  DOMAIN_REMOVED = "domain_removed",
}

export const projectActionSchema = z.nativeEnum(ProjectAction);

export enum ApiPermission {
  READ = "read",
  WRITE = "write",
  PUBLISH = "publish",
  DELETE = "delete",
}

export const apiPermissionSchema = z.nativeEnum(ApiPermission);

export const hashedApiKeySchema = z.string().brand<"HashedApiKey">();
export type HashedApiKey = z.infer<typeof hashedApiKeySchema>;

export function hashApiKey(plainKey: string): HashedApiKey {
  return crypto
    .createHash("sha256")
    .update(plainKey)
    .digest("hex") as HashedApiKey;
}

export function generateApiKey(): string {
  return crypto.randomBytes(32).toString("hex");
}

export const projectQuotaSchema = z.object({
  maxPages: z.number().positive(),
  maxAssets: z.number().positive(),
  maxBandwidth: z.number().positive(), // MB/month
  maxStorage: z.number().positive(), // MB
  currentPages: z.number().nonnegative(),
  currentAssets: z.number().nonnegative(),
  currentBandwidth: z.number().nonnegative(),
  currentStorage: z.number().nonnegative(),
});
export type ProjectQuota = z.infer<typeof projectQuotaSchema>;

export function generateVerificationToken(): string {
  return crypto.randomBytes(16).toString("hex");
}

export interface DnsRecords {
  type: string;
  name: string;
  value: string;
  ttl: number;
}

export interface SslCertificate {
  domain: DomainName;
  issuer: string;
  validFrom: Date;
  validTo: Date;
  fingerprint: string;
}

export interface DnsInstructions {
  records: DnsRecords[];
  description: string;
}
