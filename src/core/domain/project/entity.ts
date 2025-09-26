import type { Result } from "neverthrow";
import * as z from "zod";
import type { AggregateOperationResult } from "@/core/types";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import { type UserId, userIdSchema } from "../user/valueObject";
import {
  createDomainVerifiedEvent,
  createProjectCreatedEvent,
  createProjectDeletedEvent,
  createProjectPublishedEvent,
  createProjectUnpublishedEvent,
  createQuotaExceededEvent,
} from "./events";
import {
  type AnalyticsSettings,
  type ApiKeyId,
  type ApiPermission,
  analyticsSettingsSchema,
  apiKeyIdSchema,
  apiPermissionSchema,
  type CustomCodeSettings,
  customCodeSettingsSchema,
  type DomainId,
  type DomainName,
  DomainStatus,
  domainIdSchema,
  domainNameSchema,
  domainStatusSchema,
  generateApiKeyId,
  generateDomainId,
  generateHistoryId,
  generateProjectId,
  generateSettingsId,
  generateVerificationToken,
  type HashedApiKey,
  type HistoryId,
  hashApiKey,
  hashedApiKeySchema,
  historyIdSchema,
  type ProjectAction,
  type ProjectId,
  type ProjectName,
  type ProjectQuota,
  ProjectStatus,
  PublishStatus,
  projectActionSchema,
  projectIdSchema,
  projectNameSchema,
  projectStatusSchema,
  publishStatusSchema,
  type SeoSettings,
  type SettingsId,
  SslStatus,
  seoSettingsSchema,
  settingsIdSchema,
  sslStatusSchema,
  type TemplateId,
  templateIdSchema,
} from "./valueObject";

export type Project = Readonly<{
  id: ProjectId;
  userId: UserId;
  name: ProjectName;
  description?: string;
  thumbnail?: string;
  status: ProjectStatus;
  publishStatus: PublishStatus;
  templateId?: TemplateId;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  archivedAt?: Date;
}>;

export const projectSchema = z.object({
  id: projectIdSchema,
  userId: userIdSchema,
  name: projectNameSchema,
  description: z.string().max(500).optional(),
  thumbnail: z.string().url().optional(),
  status: projectStatusSchema,
  publishStatus: publishStatusSchema,
  templateId: templateIdSchema.optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date().optional(),
  archivedAt: z.date().optional(),
});

export function reconstructProject(
  data: unknown,
): Result<Project, ValidationError> {
  return validate(projectSchema, data);
}

export type CreateProjectParams = {
  userId: UserId;
  name: ProjectName;
  description?: string;
  templateId?: TemplateId;
};

export function createProject(
  params: CreateProjectParams,
): Result<AggregateOperationResult<Project>, ValidationError> {
  const now = new Date();

  const project: Project = {
    id: generateProjectId(),
    userId: params.userId,
    name: params.name,
    description: params.description,
    status: ProjectStatus.ACTIVE,
    publishStatus: PublishStatus.DRAFT,
    templateId: params.templateId,
    createdAt: now,
    updatedAt: now,
  };

  return validate(projectSchema, project).map((validatedProject) => ({
    data: validatedProject,
    events: [
      createProjectCreatedEvent(
        validatedProject.id,
        params.userId,
        validatedProject.name,
      ),
    ],
  }));
}

export function updateProject(
  project: Project,
  updates: {
    name?: ProjectName;
    description?: string;
    thumbnail?: string;
  },
): Result<AggregateOperationResult<Project>, ValidationError> {
  const updatedProject: Project = {
    ...project,
    ...updates,
    updatedAt: new Date(),
  };

  return validate(projectSchema, updatedProject).map((validatedProject) => ({
    data: validatedProject,
    events: [],
  }));
}

export function publishProject(
  project: Project,
  url: string,
): Result<AggregateOperationResult<Project>, ValidationError> {
  const now = new Date();

  const updatedProject: Project = {
    ...project,
    publishStatus: PublishStatus.PUBLISHED,
    publishedAt: now,
    updatedAt: now,
  };

  return validate(projectSchema, updatedProject).map((validatedProject) => ({
    data: validatedProject,
    events: [
      createProjectPublishedEvent(validatedProject.id, project.userId, url),
    ],
  }));
}

export function unpublishProject(
  project: Project,
): Result<AggregateOperationResult<Project>, ValidationError> {
  const updatedProject: Project = {
    ...project,
    publishStatus: PublishStatus.UNPUBLISHED,
    updatedAt: new Date(),
  };

  return validate(projectSchema, updatedProject).map((validatedProject) => ({
    data: validatedProject,
    events: [
      createProjectUnpublishedEvent(validatedProject.id, project.userId),
    ],
  }));
}

export function archiveProject(
  project: Project,
): Result<AggregateOperationResult<Project>, ValidationError> {
  const now = new Date();

  const updatedProject: Project = {
    ...project,
    status: ProjectStatus.ARCHIVED,
    archivedAt: now,
    updatedAt: now,
  };

  return validate(projectSchema, updatedProject).map((validatedProject) => ({
    data: validatedProject,
    events: [],
  }));
}

export function restoreProject(
  project: Project,
): Result<AggregateOperationResult<Project>, ValidationError> {
  const updatedProject: Project = {
    ...project,
    status: ProjectStatus.ACTIVE,
    archivedAt: undefined,
    updatedAt: new Date(),
  };

  return validate(projectSchema, updatedProject).map((validatedProject) => ({
    data: validatedProject,
    events: [],
  }));
}

export function deleteProject(
  project: Project,
): Result<AggregateOperationResult<Project>, ValidationError> {
  const updatedProject: Project = {
    ...project,
    status: ProjectStatus.DELETED,
    updatedAt: new Date(),
  };

  return validate(projectSchema, updatedProject).map((validatedProject) => ({
    data: validatedProject,
    events: [createProjectDeletedEvent(validatedProject.id, project.userId)],
  }));
}

export type ProjectSettings = Readonly<{
  id: SettingsId;
  projectId: ProjectId;
  seo: SeoSettings;
  favicon?: string;
  customCode?: CustomCodeSettings;
  analytics?: AnalyticsSettings;
  createdAt: Date;
  updatedAt: Date;
}>;

export const projectSettingsSchema = z.object({
  id: settingsIdSchema,
  projectId: projectIdSchema,
  seo: seoSettingsSchema,
  favicon: z.string().url().optional(),
  customCode: customCodeSettingsSchema.optional(),
  analytics: analyticsSettingsSchema.optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructProjectSettings(
  data: unknown,
): Result<ProjectSettings, ValidationError> {
  return validate(projectSettingsSchema, data);
}

export function createProjectSettings(
  projectId: ProjectId,
): Result<ProjectSettings, ValidationError> {
  const now = new Date();

  const settings: ProjectSettings = {
    id: generateSettingsId(),
    projectId,
    seo: {},
    createdAt: now,
    updatedAt: now,
  };

  return validate(projectSettingsSchema, settings);
}

export function updateProjectSettings(
  settings: ProjectSettings,
  updates: {
    seo?: SeoSettings;
    favicon?: string;
    customCode?: CustomCodeSettings;
    analytics?: AnalyticsSettings;
  },
): Result<ProjectSettings, ValidationError> {
  const updatedSettings: ProjectSettings = {
    ...settings,
    ...updates,
    updatedAt: new Date(),
  };

  return validate(projectSettingsSchema, updatedSettings);
}

export type ProjectDomain = Readonly<{
  id: DomainId;
  projectId: ProjectId;
  domain: DomainName;
  subdomain?: string;
  status: DomainStatus;
  sslStatus: SslStatus;
  verificationToken?: string;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}>;

export const projectDomainSchema = z.object({
  id: domainIdSchema,
  projectId: projectIdSchema,
  domain: domainNameSchema,
  subdomain: z.string().optional(),
  status: domainStatusSchema,
  sslStatus: sslStatusSchema,
  verificationToken: z.string().optional(),
  verifiedAt: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructProjectDomain(
  data: unknown,
): Result<ProjectDomain, ValidationError> {
  return validate(projectDomainSchema, data);
}

export function createProjectDomain(
  projectId: ProjectId,
  domain: DomainName,
): Result<AggregateOperationResult<ProjectDomain>, ValidationError> {
  const now = new Date();

  const projectDomain: ProjectDomain = {
    id: generateDomainId(),
    projectId,
    domain,
    status: DomainStatus.PENDING,
    sslStatus: SslStatus.NONE,
    verificationToken: generateVerificationToken(),
    createdAt: now,
    updatedAt: now,
  };

  return validate(projectDomainSchema, projectDomain).map((validated) => ({
    data: validated,
    events: [],
  }));
}

export function verifyProjectDomain(
  domain: ProjectDomain,
): Result<AggregateOperationResult<ProjectDomain>, ValidationError> {
  const now = new Date();

  const updatedDomain: ProjectDomain = {
    ...domain,
    status: DomainStatus.VERIFIED,
    verifiedAt: now,
    updatedAt: now,
  };

  return validate(projectDomainSchema, updatedDomain).map((validated) => ({
    data: validated,
    events: [createDomainVerifiedEvent(domain.projectId, domain.domain)],
  }));
}

export type ProjectHistory = Readonly<{
  id: HistoryId;
  projectId: ProjectId;
  userId: UserId;
  action: ProjectAction;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}>;

export const projectHistorySchema = z.object({
  id: historyIdSchema,
  projectId: projectIdSchema,
  userId: userIdSchema,
  action: projectActionSchema,
  description: z.string(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  createdAt: z.date(),
});

export function reconstructProjectHistory(
  data: unknown,
): Result<ProjectHistory, ValidationError> {
  return validate(projectHistorySchema, data);
}

export function createProjectHistory(
  projectId: ProjectId,
  userId: UserId,
  action: ProjectAction,
  description: string,
  metadata?: Record<string, unknown>,
): Result<ProjectHistory, ValidationError> {
  const history: ProjectHistory = {
    id: generateHistoryId(),
    projectId,
    userId,
    action,
    description,
    metadata,
    createdAt: new Date(),
  };

  return validate(projectHistorySchema, history);
}

export type ApiKey = Readonly<{
  id: ApiKeyId;
  projectId: ProjectId;
  name: string;
  key: HashedApiKey;
  permissions: ApiPermission[];
  lastUsedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  revokedAt?: Date;
}>;

export const apiKeySchema = z.object({
  id: apiKeyIdSchema,
  projectId: projectIdSchema,
  name: z.string().min(1).max(100),
  key: hashedApiKeySchema,
  permissions: z.array(apiPermissionSchema),
  lastUsedAt: z.date().optional(),
  expiresAt: z.date().optional(),
  createdAt: z.date(),
  revokedAt: z.date().optional(),
});

export function reconstructApiKey(
  data: unknown,
): Result<ApiKey, ValidationError> {
  return validate(apiKeySchema, data);
}

export function createApiKey(
  projectId: ProjectId,
  name: string,
  plainKey: string,
  permissions: ApiPermission[],
  expiresAt?: Date,
): Result<ApiKey, ValidationError> {
  const apiKey: ApiKey = {
    id: generateApiKeyId(),
    projectId,
    name,
    key: hashApiKey(plainKey),
    permissions,
    expiresAt,
    createdAt: new Date(),
  };

  return validate(apiKeySchema, apiKey);
}

export function updateApiKeyUsage(
  apiKey: ApiKey,
): Result<ApiKey, ValidationError> {
  const updatedApiKey: ApiKey = {
    ...apiKey,
    lastUsedAt: new Date(),
  };

  return validate(apiKeySchema, updatedApiKey);
}

export function revokeApiKey(apiKey: ApiKey): Result<ApiKey, ValidationError> {
  const updatedApiKey: ApiKey = {
    ...apiKey,
    revokedAt: new Date(),
  };

  return validate(apiKeySchema, updatedApiKey);
}
