import type { Result } from "neverthrow";
import type { Project } from "../entity";
import type { ProjectOperationError, ProjectRepositoryError } from "../error";
import type { Pagination } from "../schema";
import type { ProjectId, TemplateId, UserId } from "../valueObject";

// =============================================================================
// Template Types
// =============================================================================

export interface Template {
  id: TemplateId;
  name: string;
  description: string | null;
  category: TemplateCategory;
  tags: string[];
  thumbnailUrl: string | null;
  previewUrl: string | null;

  // Content
  projectSnapshot: ProjectSnapshot;
  pagesSnapshot: PageSnapshot[];
  componentsSnapshot: ComponentSnapshot[];

  // Metadata
  isPublic: boolean;
  isPremium: boolean;
  price: number | null; // in cents, null for free

  // Creator info
  authorId: UserId;
  authorName: string;

  // Stats
  usageCount: number;
  rating: number | null;
  reviewCount: number;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  description: string | null;
  category: TemplateCategory;
  tags: string[];
  thumbnailUrl: string | null;
  previewUrl: string | null;

  isPublic: boolean;
  isPremium: boolean;
  price: number | null;

  authorId: UserId;
  authorName: string;

  usageCount: number;
  rating: number | null;
  reviewCount: number;

  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}

export interface ProjectSnapshot {
  id: string;
  name: string;
  description: string | null;
  config: Record<string, unknown>;
  // Add other project fields that should be templated
}

export interface PageSnapshot {
  id: string;
  name: string;
  path: string;
  content: Record<string, unknown>;
  metadata: Record<string, unknown>;
}

export interface ComponentSnapshot {
  id: string;
  name: string;
  type: string;
  definition: Record<string, unknown>;
  styles: Record<string, unknown>;
}

export type TemplateCategory =
  | "business"
  | "portfolio"
  | "blog"
  | "ecommerce"
  | "landing"
  | "dashboard"
  | "documentation"
  | "creative"
  | "nonprofit"
  | "education";

// =============================================================================
// Template Filter and Search Types
// =============================================================================

export interface TemplateFilter {
  category?: TemplateCategory[];
  tags?: string[];
  isPublic?: boolean;
  isPremium?: boolean;
  priceRange?: {
    min?: number; // in cents
    max?: number; // in cents
  };
  rating?: {
    min?: number; // 1-5
  };
  authorId?: UserId;
}

export interface TemplateSort {
  field: "name" | "createdAt" | "updatedAt" | "usageCount" | "rating" | "price";
  order: "asc" | "desc";
}

export interface TemplateSearchOptions {
  filter?: TemplateFilter;
  sort?: TemplateSort;
  pagination?: Pagination;
}

export interface TemplateListResult {
  items: TemplateMetadata[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// =============================================================================
// Template Creation and Application Types
// =============================================================================

export interface CreateTemplateFromProjectParams {
  sourceProjectId: ProjectId;
  templateData: {
    name: string;
    description?: string;
    category: TemplateCategory;
    tags: string[];
    thumbnailUrl?: string;
    previewUrl?: string;
    isPublic: boolean;
    isPremium: boolean;
    price?: number; // in cents
  };
  includePages?: string[]; // page IDs to include, if not specified all pages are included
  includeComponents?: string[]; // component IDs to include
}

export interface ApplyTemplateToProjectParams {
  templateId: TemplateId;
  targetProjectId: ProjectId;
  customizations?: {
    projectName?: string;
    projectDescription?: string;
    colorScheme?: Record<string, string>;
    fonts?: Record<string, string>;
    content?: Record<string, unknown>;
  };
  options?: {
    replaceExistingPages?: boolean;
    mergeComponents?: boolean;
    preserveProjectConfig?: boolean;
  };
}

export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  compatibility: {
    version: string;
    features: string[];
    missingFeatures: string[];
  };
}

// =============================================================================
// Template Manager Interface
// =============================================================================

export interface TemplateManager {
  // ==========================================================================
  // Template Operations
  // ==========================================================================

  /**
   * Get full template with all content
   */
  getTemplate(
    templateId: TemplateId,
  ): Promise<Result<Template | null, ProjectRepositoryError>>;

  /**
   * Get template metadata only (without full content)
   */
  getTemplateMetadata(
    templateId: TemplateId,
  ): Promise<Result<TemplateMetadata | null, ProjectRepositoryError>>;

  /**
   * List templates with filtering, sorting, and pagination
   */
  listTemplates(
    options?: TemplateSearchOptions,
  ): Promise<Result<TemplateListResult, ProjectRepositoryError>>;

  /**
   * Search templates by text query
   */
  searchTemplates(
    query: string,
    options?: TemplateSearchOptions,
  ): Promise<Result<TemplateListResult, ProjectRepositoryError>>;

  /**
   * Get featured templates
   */
  getFeaturedTemplates(
    limit?: number,
  ): Promise<Result<TemplateMetadata[], ProjectRepositoryError>>;

  /**
   * Get popular templates
   */
  getPopularTemplates(
    limit?: number,
  ): Promise<Result<TemplateMetadata[], ProjectRepositoryError>>;

  /**
   * Get recently added templates
   */
  getRecentTemplates(
    limit?: number,
  ): Promise<Result<TemplateMetadata[], ProjectRepositoryError>>;

  /**
   * Get templates by author
   */
  getTemplatesByAuthor(
    authorId: UserId,
    options?: TemplateSearchOptions,
  ): Promise<Result<TemplateListResult, ProjectRepositoryError>>;

  // ==========================================================================
  // Template Creation and Management
  // ==========================================================================

  /**
   * Create template from existing project
   */
  createTemplateFromProject(
    authorId: UserId,
    params: CreateTemplateFromProjectParams,
  ): Promise<Result<Template, ProjectOperationError>>;

  /**
   * Update template metadata
   */
  updateTemplate(
    templateId: TemplateId,
    updates: Partial<CreateTemplateFromProjectParams["templateData"]>,
    authorId: UserId,
  ): Promise<Result<Template, ProjectOperationError>>;

  /**
   * Delete template
   */
  deleteTemplate(
    templateId: TemplateId,
    authorId: UserId,
  ): Promise<Result<void, ProjectOperationError>>;

  /**
   * Publish template (make it publicly available)
   */
  publishTemplate(
    templateId: TemplateId,
    authorId: UserId,
  ): Promise<Result<Template, ProjectOperationError>>;

  /**
   * Unpublish template
   */
  unpublishTemplate(
    templateId: TemplateId,
    authorId: UserId,
  ): Promise<Result<Template, ProjectOperationError>>;

  // ==========================================================================
  // Template Application
  // ==========================================================================

  /**
   * Apply template to existing project
   */
  applyTemplateToProject(
    params: ApplyTemplateToProjectParams,
    userId: UserId,
  ): Promise<Result<Project, ProjectOperationError>>;

  /**
   * Preview template application (dry run)
   */
  previewTemplateApplication(
    params: ApplyTemplateToProjectParams,
    userId: UserId,
  ): Promise<
    Result<
      {
        changes: {
          pages: { added: string[]; modified: string[]; removed: string[] };
          components: {
            added: string[];
            modified: string[];
            removed: string[];
          };
          config: Record<string, { old: unknown; new: unknown }>;
        };
        warnings: string[];
      },
      ProjectOperationError
    >
  >;

  // ==========================================================================
  // Template Validation and Compatibility
  // ==========================================================================

  /**
   * Validate template structure and content
   */
  validateTemplate(
    template: Template,
  ): Promise<Result<TemplateValidationResult, ProjectOperationError>>;

  /**
   * Check template compatibility with target project
   */
  checkCompatibility(
    templateId: TemplateId,
    targetProjectId: ProjectId,
  ): Promise<Result<TemplateValidationResult, ProjectOperationError>>;

  // ==========================================================================
  // Usage Tracking
  // ==========================================================================

  /**
   * Record template usage
   */
  recordTemplateUsage(
    templateId: TemplateId,
    userId: UserId,
    projectId: ProjectId,
  ): Promise<Result<void, ProjectRepositoryError>>;

  /**
   * Get template usage statistics
   */
  getTemplateStats(templateId: TemplateId): Promise<
    Result<
      {
        totalUsage: number;
        monthlyUsage: number;
        uniqueUsers: number;
        averageRating: number | null;
        reviewCount: number;
      },
      ProjectRepositoryError
    >
  >;

  // ==========================================================================
  // Access Control
  // ==========================================================================

  /**
   * Check if user has access to template
   */
  hasAccessToTemplate(
    userId: UserId,
    templateId: TemplateId,
  ): Promise<
    Result<
      {
        hasAccess: boolean;
        reason?:
          | "not_found"
          | "private"
          | "premium_required"
          | "purchase_required";
        price?: number;
      },
      ProjectOperationError
    >
  >;

  /**
   * Check if user can create templates
   */
  canCreateTemplate(
    userId: UserId,
  ): Promise<Result<boolean, ProjectOperationError>>;

  /**
   * Get user's template creation limits
   */
  getTemplateLimits(userId: UserId): Promise<
    Result<
      {
        maxTemplates: number;
        currentCount: number;
        canCreatePremium: boolean;
      },
      ProjectRepositoryError
    >
  >;

  // ==========================================================================
  // Categories and Tags
  // ==========================================================================

  /**
   * Get all template categories with counts
   */
  getCategories(): Promise<
    Result<
      Array<{
        category: TemplateCategory;
        count: number;
        displayName: string;
      }>,
      ProjectRepositoryError
    >
  >;

  /**
   * Get popular tags
   */
  getPopularTags(limit?: number): Promise<
    Result<
      Array<{
        tag: string;
        count: number;
      }>,
      ProjectRepositoryError
    >
  >;

  /**
   * Suggest tags based on template content
   */
  suggestTags(templateContent: {
    name: string;
    description?: string;
    category: TemplateCategory;
  }): Promise<Result<string[], ProjectOperationError>>;
}
