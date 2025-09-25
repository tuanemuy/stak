import type { Result } from "neverthrow";
import { err, ok } from "neverthrow";
import type * as z from "zod";
import {
  BusinessRuleViolationError,
  type ValidationError,
} from "@/core/error/domain";
import { validate } from "@/lib/validation";
import {
  createProjectParamsSchema,
  deployProjectParamsSchema,
  type projectAnalyticsSchema,
  projectApiKeySchema,
  projectDeploymentSchema,
  type projectResourceUsageSchema,
  projectSchema,
  updateProjectParamsSchema,
} from "./schema";
import type { ProjectId, UserId } from "./valueObject";
import {
  generateApiKey,
  generateApiKeyId,
  generateDeploymentId,
  generateProjectId,
  generateProjectSlugFromName,
  hashApiKey,
} from "./valueObject";

// =============================================================================
// Entity Types
// =============================================================================

export type Project = z.infer<typeof projectSchema>;
export type ProjectDeployment = z.infer<typeof projectDeploymentSchema>;
export type ProjectApiKey = z.infer<typeof projectApiKeySchema>;
export type ProjectAnalytics = z.infer<typeof projectAnalyticsSchema>;
export type ProjectResourceUsage = z.infer<typeof projectResourceUsageSchema>;

export type CreateProjectParams = z.infer<typeof createProjectParamsSchema>;
export type UpdateProjectParams = z.infer<typeof updateProjectParamsSchema>;
export type DeployProjectParams = z.infer<typeof deployProjectParamsSchema>;

// =============================================================================
// Project Entity Operations
// =============================================================================

export function reconstructProject(
  data: unknown,
): Result<Project, ValidationError<unknown>> {
  return validate(projectSchema, data);
}

export function createProject(
  userId: UserId,
  params: CreateProjectParams,
): Result<Project, ValidationError<unknown>> {
  return validate(createProjectParamsSchema, params).andThen(
    (validatedParams) => {
      const now = new Date();
      const projectId = generateProjectId();
      const slug = generateProjectSlugFromName(validatedParams.name);

      const project: Project = {
        id: projectId,
        userId,
        name: validatedParams.name,
        description: validatedParams.description ?? null,
        slug,
        status: "draft",
        visibility: validatedParams.visibility ?? "private",
        config: {
          maintenanceMode: false,
          allowIndexing: true,
        },
        templateId: validatedParams.templateId ?? null,
        thumbnailUrl: null,
        favicon: null,
        lastPublishedAt: null,
        lastActivityAt: now,
        isArchived: false,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };

      return validate(projectSchema, project);
    },
  );
}

export function updateProject(
  project: Project,
  params: UpdateProjectParams,
): Result<Project, ValidationError<unknown>> {
  return validate(updateProjectParamsSchema, params).andThen(
    (validatedParams) => {
      const updatedProject: Project = {
        ...project,
        ...(validatedParams.name && { name: validatedParams.name }),
        ...(validatedParams.description !== undefined && {
          description: validatedParams.description,
        }),
        ...(validatedParams.visibility && {
          visibility: validatedParams.visibility,
        }),
        ...(validatedParams.config && {
          config: {
            maintenanceMode: false,
            allowIndexing: true,
            ...project.config,
            ...validatedParams.config,
          },
        }),
        ...(validatedParams.thumbnailUrl !== undefined && {
          thumbnailUrl: validatedParams.thumbnailUrl,
        }),
        updatedAt: new Date(),
        lastActivityAt: new Date(),
      };

      return validate(projectSchema, updatedProject);
    },
  );
}

export function publishProject(
  project: Project,
): Result<Project, ValidationError<unknown>> {
  const updatedProject: Project = {
    ...project,
    status: "published",
    lastPublishedAt: new Date(),
    updatedAt: new Date(),
    lastActivityAt: new Date(),
  };

  return validate(projectSchema, updatedProject);
}

export function unpublishProject(
  project: Project,
): Result<Project, ValidationError<unknown>> {
  const updatedProject: Project = {
    ...project,
    status: "draft",
    updatedAt: new Date(),
    lastActivityAt: new Date(),
  };

  return validate(projectSchema, updatedProject);
}

export function archiveProject(
  project: Project,
): Result<Project, ValidationError<unknown>> {
  const updatedProject: Project = {
    ...project,
    status: "archived",
    isArchived: true,
    updatedAt: new Date(),
    lastActivityAt: new Date(),
  };

  return validate(projectSchema, updatedProject);
}

export function restoreProject(
  project: Project,
): Result<Project, ValidationError<unknown> | BusinessRuleViolationError> {
  if (!project.isArchived) {
    return err(
      new BusinessRuleViolationError(
        `Project ${project.id} is not archived`,
        "PROJECT_NOT_ARCHIVED",
      ),
    );
  }

  const updatedProject: Project = {
    ...project,
    status: "draft",
    isArchived: false,
    updatedAt: new Date(),
    lastActivityAt: new Date(),
  };

  return validate(projectSchema, updatedProject);
}

export function softDeleteProject(
  project: Project,
): Result<Project, ValidationError<unknown>> {
  const updatedProject: Project = {
    ...project,
    deletedAt: new Date(),
    updatedAt: new Date(),
  };

  return validate(projectSchema, updatedProject);
}

// =============================================================================
// Project Deployment Entity Operations
// =============================================================================

export function createProjectDeployment(
  projectId: ProjectId,
  params: DeployProjectParams,
): Result<ProjectDeployment, ValidationError<unknown>> {
  return validate(deployProjectParamsSchema, params).andThen(
    (validatedParams) => {
      const now = new Date();
      const deploymentId = generateDeploymentId();

      const deployment: ProjectDeployment = {
        id: deploymentId,
        projectId,
        environment: validatedParams.environment,
        status: "pending",
        url: null,
        buildId: null,
        commitSha: null,
        deployedAt: null,
        errorMessage: null,
        buildDuration: null,
        deployDuration: null,
        fileCount: 0,
        totalSize: 0,
        createdAt: now,
        updatedAt: now,
      };

      return validate(projectDeploymentSchema, deployment);
    },
  );
}

export function updateDeploymentStatus(
  deployment: ProjectDeployment,
  status: "building" | "deploying" | "success" | "failed" | "cancelled",
  metadata?: {
    url?: string;
    errorMessage?: string;
    buildDuration?: number;
    deployDuration?: number;
    fileCount?: number;
    totalSize?: number;
  },
): Result<ProjectDeployment, ValidationError<unknown>> {
  const now = new Date();
  const updatedDeployment: ProjectDeployment = {
    ...deployment,
    status,
    ...(metadata?.url && { url: metadata.url }),
    ...(metadata?.errorMessage && { errorMessage: metadata.errorMessage }),
    ...(metadata?.buildDuration && { buildDuration: metadata.buildDuration }),
    ...(metadata?.deployDuration && {
      deployDuration: metadata.deployDuration,
    }),
    ...(metadata?.fileCount && { fileCount: metadata.fileCount }),
    ...(metadata?.totalSize && { totalSize: metadata.totalSize }),
    ...(status === "success" && { deployedAt: now }),
    updatedAt: now,
  };

  return validate(projectDeploymentSchema, updatedDeployment);
}

// =============================================================================
// Project API Key Entity Operations
// =============================================================================

export function createProjectApiKey(
  projectId: ProjectId,
  params: {
    name: string;
    permissions: Array<"read" | "write" | "admin" | "deploy">;
    expiresAt?: Date | null;
    rateLimit?: number;
  },
): Result<{ apiKey: ProjectApiKey; rawKey: string }, ValidationError<unknown>> {
  const now = new Date();
  const apiKeyId = generateApiKeyId();
  const rawKey = generateApiKey();
  const keyHash = hashApiKey(rawKey);

  const apiKey: ProjectApiKey = {
    id: apiKeyId,
    projectId,
    name: params.name,
    keyHash,
    permissions: params.permissions,
    isActive: true,
    lastUsedAt: null,
    lastUsedIp: null,
    usageCount: 0,
    rateLimit: params.rateLimit ?? 1000,
    expiresAt: params.expiresAt ?? null,
    createdAt: now,
    updatedAt: now,
  };

  return validate(projectApiKeySchema, apiKey).map((validatedApiKey) => ({
    apiKey: validatedApiKey,
    rawKey,
  }));
}

export function updateApiKeyUsage(
  apiKey: ProjectApiKey,
  ipAddress?: string,
): Result<ProjectApiKey, ValidationError<unknown>> {
  const updatedApiKey: ProjectApiKey = {
    ...apiKey,
    lastUsedAt: new Date(),
    lastUsedIp: ipAddress ?? null,
    usageCount: apiKey.usageCount + 1,
    updatedAt: new Date(),
  };

  return validate(projectApiKeySchema, updatedApiKey);
}

export function revokeApiKey(
  apiKey: ProjectApiKey,
): Result<ProjectApiKey, ValidationError<unknown>> {
  const updatedApiKey: ProjectApiKey = {
    ...apiKey,
    isActive: false,
    updatedAt: new Date(),
  };

  return validate(projectApiKeySchema, updatedApiKey);
}

// =============================================================================
// Business Rule Validators
// =============================================================================

export function canPublishProject(
  project: Project,
): Result<true, BusinessRuleViolationError> {
  if (project.deletedAt) {
    return err(
      new BusinessRuleViolationError(
        "Operation publish is not allowed: project is deleted",
        "OPERATION_NOT_ALLOWED",
      ),
    );
  }

  if (project.status === "suspended") {
    return err(
      new BusinessRuleViolationError(
        "Operation publish is not allowed: project is suspended",
        "OPERATION_NOT_ALLOWED",
      ),
    );
  }

  if (project.config?.maintenanceMode) {
    return err(
      new BusinessRuleViolationError(
        `Project ${project.id} is in maintenance mode`,
        "MAINTENANCE_MODE_ACTIVE",
      ),
    );
  }

  return ok(true);
}

export function canEditProject(
  project: Project,
): Result<true, BusinessRuleViolationError> {
  if (project.deletedAt) {
    return err(
      new BusinessRuleViolationError(
        "Operation edit is not allowed: project is deleted",
        "OPERATION_NOT_ALLOWED",
      ),
    );
  }

  if (project.status === "suspended") {
    return err(
      new BusinessRuleViolationError(
        "Operation edit is not allowed: project is suspended",
        "OPERATION_NOT_ALLOWED",
      ),
    );
  }

  return ok(true);
}

export function canDeleteProject(
  project: Project,
): Result<true, BusinessRuleViolationError> {
  if (project.deletedAt) {
    return err(
      new BusinessRuleViolationError(
        "Operation delete is not allowed: project is already deleted",
        "OPERATION_NOT_ALLOWED",
      ),
    );
  }

  return ok(true);
}

export function canAccessProject(
  project: Project,
  userId: UserId,
): Result<true, BusinessRuleViolationError> {
  if (project.deletedAt) {
    return err(
      new BusinessRuleViolationError(
        `Project ${project.id} has been deleted`,
        "PROJECT_DELETED",
      ),
    );
  }

  if (project.userId !== userId) {
    // In a real implementation, check for shared access or organization membership
    return err(
      new BusinessRuleViolationError(
        `User ${userId} does not have access to project ${project.id}`,
        "ACCESS_DENIED",
      ),
    );
  }

  return ok(true);
}

export function isApiKeyValid(apiKey: ProjectApiKey): boolean {
  if (!apiKey.isActive) return false;
  if (apiKey.expiresAt && apiKey.expiresAt < new Date()) return false;
  return true;
}

export function hasApiKeyPermission(
  apiKey: ProjectApiKey,
  requiredPermission: "read" | "write" | "admin" | "deploy",
): boolean {
  if (!isApiKeyValid(apiKey)) return false;
  return (
    apiKey.permissions.includes(requiredPermission) ||
    apiKey.permissions.includes("admin")
  );
}

// =============================================================================
// Status Checkers
// =============================================================================

export function isProjectPublished(project: Project): boolean {
  return project.status === "published";
}

export function isProjectArchived(project: Project): boolean {
  return project.isArchived || project.status === "archived";
}

export function isProjectDeleted(project: Project): boolean {
  return project.deletedAt !== null;
}

export function isProjectOwner(project: Project, userId: UserId): boolean {
  return project.userId === userId;
}

export function isDeploymentInProgress(deployment: ProjectDeployment): boolean {
  return ["pending", "building", "deploying"].includes(deployment.status);
}

export function isDeploymentSuccessful(deployment: ProjectDeployment): boolean {
  return deployment.status === "success" && deployment.url !== null;
}

// =============================================================================
// Project Duplication
// =============================================================================

export function duplicateProject(
  sourceProject: Project,
  newUserId: UserId,
  newName: string,
): Result<Project, ValidationError<unknown>> {
  const now = new Date();
  const projectId = generateProjectId();
  const slug = generateProjectSlugFromName(newName);

  const duplicatedProject: Project = {
    ...sourceProject,
    id: projectId,
    userId: newUserId,
    name: newName,
    slug,
    status: "draft",
    visibility: "private",
    lastPublishedAt: null,
    lastActivityAt: now,
    isArchived: false,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  return validate(projectSchema, duplicatedProject);
}
