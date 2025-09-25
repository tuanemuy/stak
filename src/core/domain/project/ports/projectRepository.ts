import type { Result } from "neverthrow";
import type {
  Project,
  ProjectApiKey,
  ProjectDeployment,
  ProjectResourceUsage,
} from "../entity";
import type { ProjectRepositoryError, ResourceError } from "../error";
import type { Pagination, ProjectFilter, ProjectSort } from "../schema";
import type {
  ApiKeyId,
  DeploymentId,
  ProjectId,
  ProjectSlug,
  UserId,
} from "../valueObject";

// =============================================================================
// Repository Result Types
// =============================================================================

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProjectListOptions {
  filter?: ProjectFilter;
  sort?: ProjectSort;
  pagination?: Pagination;
}

// =============================================================================
// Project Repository Interface
// =============================================================================

export interface ProjectRepository {
  // ==========================================================================
  // Basic CRUD Operations
  // ==========================================================================

  /**
   * Save a new project or update an existing one
   */
  save(project: Project): Promise<Result<Project, ProjectRepositoryError>>;

  /**
   * Find a project by its ID
   */
  findById(
    projectId: ProjectId,
  ): Promise<Result<Project | null, ProjectRepositoryError>>;

  /**
   * Find a project by its slug
   */
  findBySlug(
    slug: ProjectSlug,
  ): Promise<Result<Project | null, ProjectRepositoryError>>;

  /**
   * Find projects by user ID with filtering, sorting, and pagination
   */
  findByUserId(
    userId: UserId,
    options?: ProjectListOptions,
  ): Promise<Result<PaginatedResult<Project>, ProjectRepositoryError>>;

  /**
   * Update an existing project
   */
  update(project: Project): Promise<Result<Project, ProjectRepositoryError>>;

  /**
   * Hard delete a project (use with caution)
   */
  delete(projectId: ProjectId): Promise<Result<void, ProjectRepositoryError>>;

  /**
   * Soft delete a project
   */
  softDelete(
    projectId: ProjectId,
  ): Promise<Result<void, ProjectRepositoryError>>;

  /**
   * Restore a soft-deleted project
   */
  restore(
    projectId: ProjectId,
  ): Promise<Result<Project, ProjectRepositoryError>>;

  // ==========================================================================
  // Bulk Operations
  // ==========================================================================

  /**
   * Bulk update multiple projects
   */
  bulkUpdate(
    projectIds: ProjectId[],
    updates: Partial<Project>,
    userId: UserId,
  ): Promise<Result<number, ProjectRepositoryError>>;

  /**
   * Bulk delete multiple projects
   */
  bulkDelete(
    projectIds: ProjectId[],
    userId: UserId,
  ): Promise<Result<number, ProjectRepositoryError>>;

  // ==========================================================================
  // Search and Query Operations
  // ==========================================================================

  /**
   * Search projects by text query
   */
  search(
    userId: UserId,
    searchQuery: string,
    options?: { pagination?: Pagination },
  ): Promise<Result<PaginatedResult<Project>, ProjectRepositoryError>>;

  /**
   * Find recently accessed projects
   */
  findRecentlyAccessed(
    userId: UserId,
    limit: number,
  ): Promise<Result<Project[], ProjectRepositoryError>>;

  /**
   * Find recently updated projects
   */
  findRecentlyUpdated(
    userId: UserId,
    limit: number,
  ): Promise<Result<Project[], ProjectRepositoryError>>;

  /**
   * Find published projects
   */
  findPublished(
    options?: ProjectListOptions,
  ): Promise<Result<PaginatedResult<Project>, ProjectRepositoryError>>;

  // ==========================================================================
  // Existence and Validation Checks
  // ==========================================================================

  /**
   * Check if a project exists by ID
   */
  existsById(
    projectId: ProjectId,
  ): Promise<Result<boolean, ProjectRepositoryError>>;

  /**
   * Check if a slug is available
   */
  isSlugAvailable(
    slug: ProjectSlug,
  ): Promise<Result<boolean, ProjectRepositoryError>>;

  /**
   * Check if a custom domain is available
   */
  isCustomDomainAvailable(
    domain: string,
  ): Promise<Result<boolean, ProjectRepositoryError>>;

  // ==========================================================================
  // Statistics and Analytics
  // ==========================================================================

  /**
   * Count projects by user ID
   */
  countByUserId(
    userId: UserId,
  ): Promise<Result<number, ProjectRepositoryError>>;

  /**
   * Count projects by status for a user
   */
  countByStatusForUser(
    userId: UserId,
  ): Promise<Result<Record<string, number>, ProjectRepositoryError>>;

  /**
   * Get storage usage for a user's projects
   */
  getStorageUsageByUserId(
    userId: UserId,
  ): Promise<Result<number, ProjectRepositoryError>>;

  /**
   * Get project statistics
   */
  getProjectStatistics(projectId: ProjectId): Promise<
    Result<
      {
        totalViews: number;
        totalDeployments: number;
        storageUsed: number;
        lastPublished: Date | null;
      },
      ProjectRepositoryError
    >
  >;

  // ==========================================================================
  // Template and Duplication Support
  // ==========================================================================

  /**
   * Count projects using a specific template
   */
  countByTemplateId(
    templateId: string,
  ): Promise<Result<number, ProjectRepositoryError>>;

  /**
   * Find projects using a specific template
   */
  findByTemplateId(
    templateId: string,
    options?: ProjectListOptions,
  ): Promise<Result<PaginatedResult<Project>, ProjectRepositoryError>>;
}

// =============================================================================
// Project Deployment Repository Interface
// =============================================================================

export interface ProjectDeploymentRepository {
  /**
   * Save a deployment record
   */
  save(
    deployment: ProjectDeployment,
  ): Promise<Result<ProjectDeployment, ProjectRepositoryError>>;

  /**
   * Find deployment by ID
   */
  findById(
    deploymentId: DeploymentId,
  ): Promise<Result<ProjectDeployment | null, ProjectRepositoryError>>;

  /**
   * Find deployments for a project
   */
  findByProjectId(
    projectId: ProjectId,
    options?: {
      environment?: "production" | "preview" | "development";
      limit?: number;
      offset?: number;
    },
  ): Promise<Result<ProjectDeployment[], ProjectRepositoryError>>;

  /**
   * Find the latest successful deployment for a project
   */
  findLatestSuccessful(
    projectId: ProjectId,
    environment?: "production" | "preview" | "development",
  ): Promise<Result<ProjectDeployment | null, ProjectRepositoryError>>;

  /**
   * Update deployment status
   */
  updateStatus(
    deploymentId: DeploymentId,
    status: "building" | "deploying" | "success" | "failed" | "cancelled",
    metadata?: Record<string, unknown>,
  ): Promise<Result<ProjectDeployment, ProjectRepositoryError>>;

  /**
   * Delete old deployments (cleanup)
   */
  deleteOldDeployments(
    projectId: ProjectId,
    keepCount: number,
  ): Promise<Result<number, ProjectRepositoryError>>;
}

// =============================================================================
// Project API Key Repository Interface
// =============================================================================

export interface ProjectApiKeyRepository {
  /**
   * Save an API key
   */
  save(
    apiKey: ProjectApiKey,
  ): Promise<Result<ProjectApiKey, ProjectRepositoryError>>;

  /**
   * Find API key by ID
   */
  findById(
    keyId: ApiKeyId,
  ): Promise<Result<ProjectApiKey | null, ProjectRepositoryError>>;

  /**
   * Find API key by hash
   */
  findByHash(
    keyHash: string,
  ): Promise<Result<ProjectApiKey | null, ProjectRepositoryError>>;

  /**
   * Find API keys for a project
   */
  findByProjectId(
    projectId: ProjectId,
  ): Promise<Result<ProjectApiKey[], ProjectRepositoryError>>;

  /**
   * Update API key usage statistics
   */
  recordUsage(
    keyId: ApiKeyId,
    metadata: {
      ipAddress?: string;
      endpoint?: string;
      timestamp: Date;
    },
  ): Promise<Result<void, ProjectRepositoryError>>;

  /**
   * Revoke an API key
   */
  revoke(keyId: ApiKeyId): Promise<Result<void, ProjectRepositoryError>>;

  /**
   * Delete an API key
   */
  delete(keyId: ApiKeyId): Promise<Result<void, ProjectRepositoryError>>;

  /**
   * Clean up expired API keys
   */
  cleanupExpired(): Promise<Result<number, ProjectRepositoryError>>;
}

// =============================================================================
// Project Resource Usage Repository Interface
// =============================================================================

export interface ProjectResourceRepository {
  /**
   * Get resource usage for a project
   */
  getUsage(
    projectId: ProjectId,
  ): Promise<Result<ProjectResourceUsage, ResourceError>>;

  /**
   * Update resource usage
   */
  updateUsage(
    usage: ProjectResourceUsage,
  ): Promise<Result<ProjectResourceUsage, ResourceError>>;

  /**
   * Get resource usage for all projects of a user
   */
  getUserResourceUsage(userId: UserId): Promise<
    Result<
      {
        totalProjects: number;
        totalStorage: number;
        totalBandwidth: number;
        totalApiCalls: number;
      },
      ResourceError
    >
  >;

  /**
   * Check if user has exceeded quotas
   */
  checkQuotas(userId: UserId): Promise<
    Result<
      {
        storage: { used: number; limit: number; exceeded: boolean };
        bandwidth: { used: number; limit: number; exceeded: boolean };
        projects: { used: number; limit: number; exceeded: boolean };
      },
      ResourceError
    >
  >;
}
