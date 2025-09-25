import { AnyError } from "@/lib/error";
import type { ApiKeyId, DeploymentId, ProjectId, UserId } from "./valueObject";

// =============================================================================
// Error Codes
// =============================================================================

// Repository related error codes
export const ProjectRepositoryErrorCode = {
  // Project related
  PROJECT_NOT_FOUND: "PROJECT_NOT_FOUND",
  PROJECT_ALREADY_EXISTS: "PROJECT_ALREADY_EXISTS",
  SLUG_ALREADY_EXISTS: "SLUG_ALREADY_EXISTS",

  // Deployment related
  DEPLOYMENT_NOT_FOUND: "DEPLOYMENT_NOT_FOUND",

  // API Key related
  API_KEY_NOT_FOUND: "API_KEY_NOT_FOUND",

  // Analytics related
  ANALYTICS_NOT_FOUND: "ANALYTICS_NOT_FOUND",

  // Generic
  DATABASE_CONNECTION_FAILED: "DATABASE_CONNECTION_FAILED",
  TRANSACTION_FAILED: "TRANSACTION_FAILED",
  CONSTRAINT_VIOLATION: "CONSTRAINT_VIOLATION",
  OPERATION_FAILED: "OPERATION_FAILED",
} as const;

export type ProjectRepositoryErrorCode =
  (typeof ProjectRepositoryErrorCode)[keyof typeof ProjectRepositoryErrorCode];

// Project access and authorization error codes
export const ProjectAccessErrorCode = {
  // Access control
  ACCESS_DENIED: "ACCESS_DENIED",
  OWNER_MISMATCH: "OWNER_MISMATCH",
  INSUFFICIENT_PERMISSIONS: "INSUFFICIENT_PERMISSIONS",

  // API Key access
  API_KEY_INVALID: "API_KEY_INVALID",
  API_KEY_EXPIRED: "API_KEY_EXPIRED",
  API_KEY_REVOKED: "API_KEY_REVOKED",
  API_KEY_PERMISSION_DENIED: "API_KEY_PERMISSION_DENIED",
  API_KEY_RATE_LIMITED: "API_KEY_RATE_LIMITED",

  // Project status
  PROJECT_DELETED: "PROJECT_DELETED",
  PROJECT_ARCHIVED: "PROJECT_ARCHIVED",
  PROJECT_SUSPENDED: "PROJECT_SUSPENDED",
} as const;

export type ProjectAccessErrorCode =
  (typeof ProjectAccessErrorCode)[keyof typeof ProjectAccessErrorCode];

// Project operation error codes
export const ProjectOperationErrorCode = {
  // Project state
  INVALID_PROJECT_STATE: "INVALID_PROJECT_STATE",
  PROJECT_ALREADY_PUBLISHED: "PROJECT_ALREADY_PUBLISHED",
  PROJECT_NOT_PUBLISHED: "PROJECT_NOT_PUBLISHED",
  PROJECT_ALREADY_ARCHIVED: "PROJECT_ALREADY_ARCHIVED",
  PROJECT_NOT_ARCHIVED: "PROJECT_NOT_ARCHIVED",

  // Operation constraints
  OPERATION_NOT_ALLOWED: "OPERATION_NOT_ALLOWED",
  MAINTENANCE_MODE_ACTIVE: "MAINTENANCE_MODE_ACTIVE",

  // Duplication
  DUPLICATION_FAILED: "DUPLICATION_FAILED",
  TEMPLATE_APPLICATION_FAILED: "TEMPLATE_APPLICATION_FAILED",

  // Configuration
  INVALID_CONFIGURATION: "INVALID_CONFIGURATION",
  DOMAIN_CONFIGURATION_FAILED: "DOMAIN_CONFIGURATION_FAILED",
} as const;

export type ProjectOperationErrorCode =
  (typeof ProjectOperationErrorCode)[keyof typeof ProjectOperationErrorCode];

// Deployment related error codes
export const DeploymentErrorCode = {
  // Build process
  BUILD_FAILED: "BUILD_FAILED",
  BUILD_TIMEOUT: "BUILD_TIMEOUT",
  BUILD_CANCELLED: "BUILD_CANCELLED",

  // Deployment process
  DEPLOYMENT_FAILED: "DEPLOYMENT_FAILED",
  DEPLOYMENT_TIMEOUT: "DEPLOYMENT_TIMEOUT",
  DEPLOYMENT_CANCELLED: "DEPLOYMENT_CANCELLED",

  // Environment
  INVALID_ENVIRONMENT: "INVALID_ENVIRONMENT",
  ENVIRONMENT_NOT_AVAILABLE: "ENVIRONMENT_NOT_AVAILABLE",

  // Assets
  ASSET_OPTIMIZATION_FAILED: "ASSET_OPTIMIZATION_FAILED",
  FILE_UPLOAD_FAILED: "FILE_UPLOAD_FAILED",
  CACHE_INVALIDATION_FAILED: "CACHE_INVALIDATION_FAILED",

  // Domain
  DOMAIN_VERIFICATION_FAILED: "DOMAIN_VERIFICATION_FAILED",
  SSL_CERTIFICATE_FAILED: "SSL_CERTIFICATE_FAILED",
} as const;

export type DeploymentErrorCode =
  (typeof DeploymentErrorCode)[keyof typeof DeploymentErrorCode];

// Resource and quota error codes
export const ResourceErrorCode = {
  // Storage
  STORAGE_QUOTA_EXCEEDED: "STORAGE_QUOTA_EXCEEDED",
  STORAGE_LIMIT_REACHED: "STORAGE_LIMIT_REACHED",

  // Bandwidth
  BANDWIDTH_QUOTA_EXCEEDED: "BANDWIDTH_QUOTA_EXCEEDED",
  BANDWIDTH_LIMIT_REACHED: "BANDWIDTH_LIMIT_REACHED",

  // Deployments
  DEPLOYMENT_QUOTA_EXCEEDED: "DEPLOYMENT_QUOTA_EXCEEDED",
  DEPLOYMENT_LIMIT_REACHED: "DEPLOYMENT_LIMIT_REACHED",

  // API Usage
  API_QUOTA_EXCEEDED: "API_QUOTA_EXCEEDED",
  API_RATE_LIMIT_EXCEEDED: "API_RATE_LIMIT_EXCEEDED",

  // Project limits
  PROJECT_LIMIT_REACHED: "PROJECT_LIMIT_REACHED",
  MAX_PROJECTS_EXCEEDED: "MAX_PROJECTS_EXCEEDED",

  // Files
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  UNSUPPORTED_FILE_TYPE: "UNSUPPORTED_FILE_TYPE",
  MAX_FILES_EXCEEDED: "MAX_FILES_EXCEEDED",
} as const;

export type ResourceErrorCode =
  (typeof ResourceErrorCode)[keyof typeof ResourceErrorCode];

// =============================================================================
// Error Classes
// =============================================================================

export class ProjectRepositoryError extends AnyError {
  override readonly name = "ProjectRepositoryError";
  readonly code: ProjectRepositoryErrorCode;

  constructor(
    code: ProjectRepositoryErrorCode,
    message: string,
    cause?: unknown,
  ) {
    super(message, cause);
    this.code = code;
  }
}

export class ProjectAccessError extends AnyError {
  override readonly name = "ProjectAccessError";
  readonly code: ProjectAccessErrorCode;

  constructor(code: ProjectAccessErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class ProjectOperationError extends AnyError {
  override readonly name = "ProjectOperationError";
  readonly code: ProjectOperationErrorCode;

  constructor(
    code: ProjectOperationErrorCode,
    message: string,
    cause?: unknown,
  ) {
    super(message, cause);
    this.code = code;
  }
}

export class DeploymentError extends AnyError {
  override readonly name = "DeploymentError";
  readonly code: DeploymentErrorCode;

  constructor(code: DeploymentErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class ResourceError extends AnyError {
  override readonly name = "ResourceError";
  readonly code: ResourceErrorCode;

  constructor(code: ResourceErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

// =============================================================================
// Error Factory Functions
// =============================================================================

export const ProjectRepositoryErrors = {
  projectNotFound: (projectId: ProjectId) =>
    new ProjectRepositoryError(
      ProjectRepositoryErrorCode.PROJECT_NOT_FOUND,
      `Project with ID ${projectId} not found`,
    ),

  projectAlreadyExists: (identifier: string) =>
    new ProjectRepositoryError(
      ProjectRepositoryErrorCode.PROJECT_ALREADY_EXISTS,
      `Project ${identifier} already exists`,
    ),

  slugAlreadyExists: (slug: string) =>
    new ProjectRepositoryError(
      ProjectRepositoryErrorCode.SLUG_ALREADY_EXISTS,
      `Project slug ${slug} is already taken`,
    ),

  deploymentNotFound: (deploymentId: DeploymentId) =>
    new ProjectRepositoryError(
      ProjectRepositoryErrorCode.DEPLOYMENT_NOT_FOUND,
      `Deployment with ID ${deploymentId} not found`,
    ),

  apiKeyNotFound: (keyId: ApiKeyId) =>
    new ProjectRepositoryError(
      ProjectRepositoryErrorCode.API_KEY_NOT_FOUND,
      `API key with ID ${keyId} not found`,
    ),

  databaseError: (operation: string, cause?: unknown) =>
    new ProjectRepositoryError(
      ProjectRepositoryErrorCode.DATABASE_CONNECTION_FAILED,
      `Database operation failed: ${operation}`,
      cause,
    ),
} as const;

export const ProjectAccessErrors = {
  accessDenied: (projectId: ProjectId, userId: UserId) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.ACCESS_DENIED,
      `User ${userId} does not have access to project ${projectId}`,
    ),

  ownerMismatch: (projectId: ProjectId) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.OWNER_MISMATCH,
      `You are not the owner of project ${projectId}`,
    ),

  insufficientPermissions: (action: string) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.INSUFFICIENT_PERMISSIONS,
      `Insufficient permissions to ${action}`,
    ),

  apiKeyInvalid: () =>
    new ProjectAccessError(
      ProjectAccessErrorCode.API_KEY_INVALID,
      "Invalid API key provided",
    ),

  apiKeyExpired: (keyId: ApiKeyId) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.API_KEY_EXPIRED,
      `API key ${keyId} has expired`,
    ),

  apiKeyRevoked: (keyId: ApiKeyId) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.API_KEY_REVOKED,
      `API key ${keyId} has been revoked`,
    ),

  apiKeyPermissionDenied: (permission: string) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.API_KEY_PERMISSION_DENIED,
      `API key does not have ${permission} permission`,
    ),

  apiKeyRateLimited: (limit: number) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.API_KEY_RATE_LIMITED,
      `API key rate limit of ${limit} requests exceeded`,
    ),

  projectDeleted: (projectId: ProjectId) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.PROJECT_DELETED,
      `Project ${projectId} has been deleted`,
    ),

  projectArchived: (projectId: ProjectId) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.PROJECT_ARCHIVED,
      `Project ${projectId} is archived`,
    ),

  projectSuspended: (projectId: ProjectId) =>
    new ProjectAccessError(
      ProjectAccessErrorCode.PROJECT_SUSPENDED,
      `Project ${projectId} has been suspended`,
    ),
} as const;

export const ProjectOperationErrors = {
  invalidProjectState: (currentState: string, operation: string) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.INVALID_PROJECT_STATE,
      `Cannot ${operation} project in ${currentState} state`,
    ),

  projectAlreadyPublished: (projectId: ProjectId) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.PROJECT_ALREADY_PUBLISHED,
      `Project ${projectId} is already published`,
    ),

  projectNotPublished: (projectId: ProjectId) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.PROJECT_NOT_PUBLISHED,
      `Project ${projectId} is not published`,
    ),

  projectAlreadyArchived: (projectId: ProjectId) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.PROJECT_ALREADY_ARCHIVED,
      `Project ${projectId} is already archived`,
    ),

  projectNotArchived: (projectId: ProjectId) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.PROJECT_NOT_ARCHIVED,
      `Project ${projectId} is not archived`,
    ),

  operationNotAllowed: (operation: string, reason: string) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.OPERATION_NOT_ALLOWED,
      `Operation ${operation} is not allowed: ${reason}`,
    ),

  maintenanceModeActive: (projectId: ProjectId) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.MAINTENANCE_MODE_ACTIVE,
      `Project ${projectId} is in maintenance mode`,
    ),

  duplicationFailed: (reason: string, cause?: unknown) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.DUPLICATION_FAILED,
      `Project duplication failed: ${reason}`,
      cause,
    ),

  templateApplicationFailed: (templateId: string, reason: string) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.TEMPLATE_APPLICATION_FAILED,
      `Failed to apply template ${templateId}: ${reason}`,
    ),

  invalidConfiguration: (field: string, reason: string) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.INVALID_CONFIGURATION,
      `Invalid ${field} configuration: ${reason}`,
    ),

  domainConfigurationFailed: (domain: string, reason: string) =>
    new ProjectOperationError(
      ProjectOperationErrorCode.DOMAIN_CONFIGURATION_FAILED,
      `Failed to configure domain ${domain}: ${reason}`,
    ),
} as const;

export const DeploymentErrors = {
  buildFailed: (reason: string, cause?: unknown) =>
    new DeploymentError(
      DeploymentErrorCode.BUILD_FAILED,
      `Build failed: ${reason}`,
      cause,
    ),

  buildTimeout: (timeoutMinutes: number) =>
    new DeploymentError(
      DeploymentErrorCode.BUILD_TIMEOUT,
      `Build timed out after ${timeoutMinutes} minutes`,
    ),

  deploymentFailed: (reason: string, cause?: unknown) =>
    new DeploymentError(
      DeploymentErrorCode.DEPLOYMENT_FAILED,
      `Deployment failed: ${reason}`,
      cause,
    ),

  deploymentTimeout: (timeoutMinutes: number) =>
    new DeploymentError(
      DeploymentErrorCode.DEPLOYMENT_TIMEOUT,
      `Deployment timed out after ${timeoutMinutes} minutes`,
    ),

  invalidEnvironment: (environment: string) =>
    new DeploymentError(
      DeploymentErrorCode.INVALID_ENVIRONMENT,
      `Invalid deployment environment: ${environment}`,
    ),

  environmentNotAvailable: (environment: string) =>
    new DeploymentError(
      DeploymentErrorCode.ENVIRONMENT_NOT_AVAILABLE,
      `Deployment environment ${environment} is not available`,
    ),

  fileUploadFailed: (filename: string, cause?: unknown) =>
    new DeploymentError(
      DeploymentErrorCode.FILE_UPLOAD_FAILED,
      `Failed to upload file: ${filename}`,
      cause,
    ),

  domainVerificationFailed: (domain: string, reason: string) =>
    new DeploymentError(
      DeploymentErrorCode.DOMAIN_VERIFICATION_FAILED,
      `Domain verification failed for ${domain}: ${reason}`,
    ),

  sslCertificateFailed: (domain: string, reason: string) =>
    new DeploymentError(
      DeploymentErrorCode.SSL_CERTIFICATE_FAILED,
      `SSL certificate creation failed for ${domain}: ${reason}`,
    ),
} as const;

export const ResourceErrors = {
  storageQuotaExceeded: (used: number, limit: number) =>
    new ResourceError(
      ResourceErrorCode.STORAGE_QUOTA_EXCEEDED,
      `Storage quota exceeded: ${used}/${limit} bytes used`,
    ),

  bandwidthQuotaExceeded: (used: number, limit: number, period: string) =>
    new ResourceError(
      ResourceErrorCode.BANDWIDTH_QUOTA_EXCEEDED,
      `Bandwidth quota exceeded: ${used}/${limit} bytes used this ${period}`,
    ),

  deploymentQuotaExceeded: (used: number, limit: number, period: string) =>
    new ResourceError(
      ResourceErrorCode.DEPLOYMENT_QUOTA_EXCEEDED,
      `Deployment quota exceeded: ${used}/${limit} deployments used this ${period}`,
    ),

  apiQuotaExceeded: (used: number, limit: number, period: string) =>
    new ResourceError(
      ResourceErrorCode.API_QUOTA_EXCEEDED,
      `API quota exceeded: ${used}/${limit} requests used this ${period}`,
    ),

  apiRateLimitExceeded: (limit: number, windowSeconds: number) =>
    new ResourceError(
      ResourceErrorCode.API_RATE_LIMIT_EXCEEDED,
      `API rate limit exceeded: ${limit} requests per ${windowSeconds} seconds`,
    ),

  projectLimitReached: (userId: UserId, limit: number) =>
    new ResourceError(
      ResourceErrorCode.PROJECT_LIMIT_REACHED,
      `User ${userId} has reached the project limit of ${limit}`,
    ),

  fileTooLarge: (size: number, maxSize: number) =>
    new ResourceError(
      ResourceErrorCode.FILE_TOO_LARGE,
      `File size ${size} bytes exceeds maximum limit of ${maxSize} bytes`,
    ),

  unsupportedFileType: (type: string, supportedTypes: string[]) =>
    new ResourceError(
      ResourceErrorCode.UNSUPPORTED_FILE_TYPE,
      `File type ${type} is not supported. Supported types: ${supportedTypes.join(", ")}`,
    ),

  maxFilesExceeded: (count: number, limit: number) =>
    new ResourceError(
      ResourceErrorCode.MAX_FILES_EXCEEDED,
      `Maximum file count exceeded: ${count}/${limit} files`,
    ),
} as const;

// =============================================================================
// Type Guards
// =============================================================================

export function isProjectRepositoryError(
  error: unknown,
): error is ProjectRepositoryError {
  return error instanceof ProjectRepositoryError;
}

export function isProjectAccessError(
  error: unknown,
): error is ProjectAccessError {
  return error instanceof ProjectAccessError;
}

export function isProjectOperationError(
  error: unknown,
): error is ProjectOperationError {
  return error instanceof ProjectOperationError;
}

export function isDeploymentError(error: unknown): error is DeploymentError {
  return error instanceof DeploymentError;
}

export function isResourceError(error: unknown): error is ResourceError {
  return error instanceof ResourceError;
}

// Combined type guard for any project domain error
export function isProjectError(
  error: unknown,
): error is
  | ProjectRepositoryError
  | ProjectAccessError
  | ProjectOperationError
  | DeploymentError
  | ResourceError {
  return (
    isProjectRepositoryError(error) ||
    isProjectAccessError(error) ||
    isProjectOperationError(error) ||
    isDeploymentError(error) ||
    isResourceError(error)
  );
}
