import type { Result } from "neverthrow";
import { err, ok } from "neverthrow";
import type * as z from "zod";
import {
  AccessControlError,
  BusinessRuleViolationError,
  RepositoryError,
} from "@/core/error/domain";
import { type ValidationError, validate } from "@/lib/validation";
import {
  type applyTemplateParamsSchema,
  type bulkUpdatePagesParamsSchema,
  createPageParamsSchema,
  createPageVersionParamsSchema,
  duplicatePageParamsSchema,
  type pageActivitySchema,
  type pageAnalyticsSchema,
  type pageFilterSchema,
  pageNodeSchema,
  pageSchema,
  type pageSortSchema,
  pageVersionSchema,
  type paginationSchema,
  type reorderPagesParamsSchema,
  restorePageVersionParamsSchema,
  updatePageContentParamsSchema,
  updatePageHierarchyParamsSchema,
  updatePageParamsSchema,
} from "./schema";
import type {
  PageId,
  PagePath,
  PageVersionId,
  ProjectId,
  UserId,
} from "./valueObject";
import {
  calculateCharacterCount,
  calculateWordCount,
  estimateReadingTime,
  generateContentChecksum,
  generatePageId,
  generatePageVersionId,
  getMaxOrderInParent,
  getPathDepth,
  hasCircularReference,
  isReservedPath,
  normalizePath,
} from "./valueObject";

// =============================================================================
// Entity Types
// =============================================================================

export type Page = z.infer<typeof pageSchema>;
export type PageVersion = z.infer<typeof pageVersionSchema>;
export type PageNode = z.infer<typeof pageNodeSchema>;
export type PageActivity = z.infer<typeof pageActivitySchema>;
export type PageAnalytics = z.infer<typeof pageAnalyticsSchema>;
export type PageFilter = z.infer<typeof pageFilterSchema>;
export type PageSort = z.infer<typeof pageSortSchema>;
export type Pagination = z.infer<typeof paginationSchema>;

export type CreatePageParams = z.infer<typeof createPageParamsSchema>;
export type UpdatePageParams = z.infer<typeof updatePageParamsSchema>;
export type UpdatePageContentParams = z.infer<
  typeof updatePageContentParamsSchema
>;
export type UpdatePageHierarchyParams = z.infer<
  typeof updatePageHierarchyParamsSchema
>;
export type DuplicatePageParams = z.infer<typeof duplicatePageParamsSchema>;
export type ApplyTemplateParams = z.infer<typeof applyTemplateParamsSchema>;
export type BulkUpdatePagesParams = z.infer<typeof bulkUpdatePagesParamsSchema>;
export type ReorderPagesParams = z.infer<typeof reorderPagesParamsSchema>;
export type CreatePageVersionParams = z.infer<
  typeof createPageVersionParamsSchema
>;
export type RestorePageVersionParams = z.infer<
  typeof restorePageVersionParamsSchema
>;

// =============================================================================
// Page Entity Operations
// =============================================================================

export function reconstructPage(
  data: unknown,
): Result<Page, ValidationError<unknown>> {
  return validate(pageSchema, data);
}

export function createPage(
  projectId: ProjectId,
  userId: UserId,
  params: CreatePageParams,
  options?: {
    getAllPages?: (projectId: ProjectId) => Array<{
      id: PageId;
      path: PagePath;
      parentId: PageId | null;
      order: number;
    }>;
    maxDepth?: number;
  },
): Result<
  Page,
  ValidationError<unknown> | RepositoryError | BusinessRuleViolationError
> {
  return validate(createPageParamsSchema, params).andThen((validatedParams) => {
    const now = new Date();
    const pageId = generatePageId();

    // Validate and normalize path
    const normalizedPath = normalizePath(validatedParams.path);

    // Check if path is reserved
    if (isReservedPath(normalizedPath)) {
      return err(
        new RepositoryError(
          `Invalid path "${normalizedPath}": path is reserved`,
          "INVALID_PATH",
        ),
      );
    }

    // Validate path depth
    const pathDepth = getPathDepth(normalizedPath);
    const maxDepth = options?.maxDepth ?? 10;
    if (pathDepth > maxDepth) {
      return err(
        new RepositoryError(
          `Invalid path "${normalizedPath}": exceeds maximum depth of ${maxDepth}`,
          "PATH_TOO_DEEP",
        ),
      );
    }

    // Check for circular references if parent is specified
    if (validatedParams.parentId && options?.getAllPages) {
      if (
        hasCircularReference(
          pageId,
          validatedParams.parentId,
          options.getAllPages,
          projectId,
        )
      ) {
        return err(
          new RepositoryError(
            `Cannot set parent ${validatedParams.parentId} for page ${pageId}: circular reference`,
            "CIRCULAR_REFERENCE",
          ),
        );
      }
    }

    // Calculate order if not specified
    let order = 0;
    if (options?.getAllPages) {
      order =
        getMaxOrderInParent(
          validatedParams.parentId ?? null,
          options.getAllPages,
          projectId,
        ) + 1;
    }

    // Create initial content
    const initialContent = validatedParams.content || {};

    // Calculate content metadata
    const _wordCount = calculateWordCount(initialContent);
    const _characterCount = calculateCharacterCount(initialContent);

    const page: Page = {
      id: pageId,
      projectId,
      name: validatedParams.name,
      description: validatedParams.description ?? null,
      path: normalizedPath,
      status: "draft",
      type: validatedParams.type ?? "page",
      parentId: validatedParams.parentId ?? null,
      order,
      config: {
        isLocked: false,
        lockReason: null,
        tags: [],
        categories: [],
        ...validatedParams.config,
      },
      content: initialContent,
      currentVersionId: null, // Will be set when first version is created
      publishedVersionId: null,
      thumbnailUrl: null,
      lastPublishedAt: null,
      lastActivityAt: now,
      viewCount: 0,
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
      createdBy: userId,
      updatedBy: userId,
      createdAt: now,
      updatedAt: now,
    };

    return validate(pageSchema, page);
  });
}

export function updatePage(
  page: Page,
  params: UpdatePageParams,
  userId: UserId,
  options?: {
    getAllPages?: (projectId: ProjectId) => Array<{
      id: PageId;
      path: PagePath;
      parentId: PageId | null;
      order: number;
    }>;
    maxDepth?: number;
  },
): Result<
  Page,
  ValidationError<unknown> | RepositoryError | BusinessRuleViolationError
> {
  return validate(updatePageParamsSchema, params).andThen((validatedParams) => {
    // Check if page can be edited
    const canEditResult = canEditPage(page);
    if (canEditResult.isErr()) {
      return err(canEditResult.error);
    }

    let updatedPath = page.path;

    // Handle path update
    if (validatedParams.path && validatedParams.path !== page.path) {
      const normalizedPath = normalizePath(validatedParams.path);

      // Check if path is reserved
      if (isReservedPath(normalizedPath)) {
        return err(
          new RepositoryError(
            `Invalid path "${normalizedPath}": path is reserved`,
            "INVALID_PATH",
          ),
        );
      }

      // Validate path depth
      const pathDepth = getPathDepth(normalizedPath);
      const maxDepth = options?.maxDepth ?? 10;
      if (pathDepth > maxDepth) {
        return err(
          new RepositoryError(
            `Invalid path "${normalizedPath}": exceeds maximum depth of ${maxDepth}`,
            "PATH_TOO_DEEP",
          ),
        );
      }

      updatedPath = normalizedPath;
    }

    // Handle parent ID update
    if (
      validatedParams.parentId !== undefined &&
      validatedParams.parentId !== page.parentId
    ) {
      if (validatedParams.parentId && options?.getAllPages) {
        // Check for circular references
        if (
          hasCircularReference(
            page.id,
            validatedParams.parentId,
            options.getAllPages,
            page.projectId,
          )
        ) {
          return err(
            new RepositoryError(
              `Cannot set parent ${validatedParams.parentId} for page ${page.id}: circular reference`,
              "CIRCULAR_REFERENCE",
            ),
          );
        }

        // Check if target parent exists and is valid
        const allPages = options.getAllPages(page.projectId);
        const targetParent = allPages.find(
          (p) => p.id === validatedParams.parentId,
        );
        if (!targetParent) {
          return err(
            new RepositoryError(
              `Parent page ${validatedParams.parentId} not found`,
              "PARENT_NOT_FOUND",
            ),
          );
        }
      }
    }

    const updatedPage: Page = {
      ...page,
      ...(validatedParams.name && { name: validatedParams.name }),
      ...(validatedParams.description !== undefined && {
        description: validatedParams.description,
      }),
      ...(validatedParams.path && { path: updatedPath }),
      ...(validatedParams.type && { type: validatedParams.type }),
      ...(validatedParams.parentId !== undefined && {
        parentId: validatedParams.parentId,
      }),
      ...(validatedParams.order !== undefined && {
        order: validatedParams.order,
      }),
      ...(validatedParams.config && {
        config: {
          isLocked: false,
          lockReason: null,
          tags: [],
          categories: [],
          ...page.config,
          ...validatedParams.config,
        },
      }),
      ...(validatedParams.thumbnailUrl !== undefined && {
        thumbnailUrl: validatedParams.thumbnailUrl,
      }),
      updatedBy: userId,
      updatedAt: new Date(),
      lastActivityAt: new Date(),
    };

    return validate(pageSchema, updatedPage);
  });
}

export function updatePageContent(
  page: Page,
  params: UpdatePageContentParams,
  userId: UserId,
): Result<
  { page: Page; version?: PageVersion },
  ValidationError<unknown> | BusinessRuleViolationError
> {
  return validate(updatePageContentParamsSchema, params).andThen(
    (validatedParams) => {
      // Check if page can be edited
      const canEditResult = canEditPage(page);
      if (canEditResult.isErr()) {
        return err(canEditResult.error);
      }

      // Calculate content metadata
      const wordCount = calculateWordCount(validatedParams.content);
      const characterCount = calculateCharacterCount(validatedParams.content);
      const estimatedReadTime = estimateReadingTime(wordCount);
      const checksum = generateContentChecksum(validatedParams.content);

      // Create new version
      const versionId = generatePageVersionId();
      const versionNumber = 1; // This should be calculated based on existing versions

      const newVersion: PageVersion = {
        id: versionId,
        pageId: page.id,
        versionNumber,
        title: validatedParams.title || page.name,
        content: validatedParams.content,
        metadata: {
          wordCount,
          characterCount,
          estimatedReadTime,
          lastEditedBy: userId,
          editReason: validatedParams.reason || null,
          checksum,
        },
        publishedAt: validatedParams.autoPublish ? new Date() : null,
        isPublished: validatedParams.autoPublish,
        createdBy: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedPage: Page = {
        ...page,
        content: validatedParams.content,
        currentVersionId: versionId,
        ...(validatedParams.autoPublish && {
          publishedVersionId: versionId,
          status: "published",
          lastPublishedAt: new Date(),
        }),
        updatedBy: userId,
        updatedAt: new Date(),
        lastActivityAt: new Date(),
      };

      return validate(pageSchema, updatedPage).andThen((validatedPage) =>
        validate(pageVersionSchema, newVersion).map((validatedVersion) => ({
          page: validatedPage,
          version: validatedVersion,
        })),
      );
    },
  );
}

export function publishPage(
  page: Page,
  userId: UserId,
  versionId?: PageVersionId,
): Result<Page, ValidationError<unknown> | BusinessRuleViolationError> {
  // Check if page can be published
  const canPublishResult = canPublishPage(page);
  if (canPublishResult.isErr()) {
    return err(canPublishResult.error);
  }

  const now = new Date();
  const targetVersionId = versionId || page.currentVersionId;

  if (!targetVersionId) {
    return err(
      new BusinessRuleViolationError(
        "Cannot publish: no version available",
        "NO_VERSION_AVAILABLE",
      ),
    );
  }

  const updatedPage: Page = {
    ...page,
    status: "published",
    publishedVersionId: targetVersionId,
    lastPublishedAt: now,
    updatedBy: userId,
    updatedAt: now,
    lastActivityAt: now,
  };

  return validate(pageSchema, updatedPage);
}

export function unpublishPage(
  page: Page,
  userId: UserId,
): Result<Page, ValidationError<unknown> | BusinessRuleViolationError> {
  if (page.status !== "published") {
    return err(
      new BusinessRuleViolationError(
        "Cannot unpublish: page is not published",
        "PAGE_NOT_PUBLISHED",
      ),
    );
  }

  const updatedPage: Page = {
    ...page,
    status: "draft",
    publishedVersionId: null,
    updatedBy: userId,
    updatedAt: new Date(),
    lastActivityAt: new Date(),
  };

  return validate(pageSchema, updatedPage);
}

export function archivePage(
  page: Page,
  userId: UserId,
): Result<Page, ValidationError<unknown> | BusinessRuleViolationError> {
  const canArchiveResult = canArchivePage(page);
  if (canArchiveResult.isErr()) {
    return err(canArchiveResult.error);
  }

  const updatedPage: Page = {
    ...page,
    status: "archived",
    updatedBy: userId,
    updatedAt: new Date(),
    lastActivityAt: new Date(),
  };

  return validate(pageSchema, updatedPage);
}

export function restorePage(
  page: Page,
  userId: UserId,
): Result<Page, ValidationError<unknown> | BusinessRuleViolationError> {
  if (page.status !== "archived") {
    return err(
      new BusinessRuleViolationError(
        "Cannot restore: page is not archived",
        "PAGE_NOT_ARCHIVED",
      ),
    );
  }

  const updatedPage: Page = {
    ...page,
    status: "draft",
    updatedBy: userId,
    updatedAt: new Date(),
    lastActivityAt: new Date(),
  };

  return validate(pageSchema, updatedPage);
}

export function softDeletePage(
  page: Page,
  userId: UserId,
): Result<Page, ValidationError<unknown> | BusinessRuleViolationError> {
  const canDeleteResult = canDeletePage(page);
  if (canDeleteResult.isErr()) {
    return err(canDeleteResult.error);
  }

  const updatedPage: Page = {
    ...page,
    isDeleted: true,
    deletedAt: new Date(),
    deletedBy: userId,
    updatedBy: userId,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage);
}

export function updatePageHierarchy(
  page: Page,
  params: UpdatePageHierarchyParams,
  userId: UserId,
  getAllPages: (projectId: ProjectId) => Array<{
    id: PageId;
    parentId: PageId | null;
    order: number;
  }>,
): Result<
  Page,
  ValidationError<unknown> | BusinessRuleViolationError | RepositoryError
> {
  return validate(updatePageHierarchyParamsSchema, params).andThen(
    (validatedParams) => {
      const canEditResult = canEditPage(page);
      if (canEditResult.isErr()) {
        return err(canEditResult.error);
      }

      // Check for circular references if parent is being changed
      if (
        validatedParams.parentId !== undefined &&
        validatedParams.parentId !== page.parentId
      ) {
        if (
          validatedParams.parentId &&
          hasCircularReference(
            page.id,
            validatedParams.parentId,
            getAllPages,
            page.projectId,
          )
        ) {
          return err(
            new RepositoryError(
              `Cannot set parent ${validatedParams.parentId} for page ${page.id}: circular reference`,
              "CIRCULAR_REFERENCE",
            ),
          );
        }
      }

      // Calculate new order if not specified
      let newOrder = validatedParams.order;
      if (
        newOrder === undefined &&
        validatedParams.parentId !== page.parentId
      ) {
        newOrder =
          getMaxOrderInParent(
            validatedParams.parentId ?? null,
            getAllPages,
            page.projectId,
          ) + 1;
      }

      const updatedPage: Page = {
        ...page,
        ...(validatedParams.parentId !== undefined && {
          parentId: validatedParams.parentId,
        }),
        ...(newOrder !== undefined && { order: newOrder }),
        updatedBy: userId,
        updatedAt: new Date(),
        lastActivityAt: new Date(),
      };

      return validate(pageSchema, updatedPage);
    },
  );
}

export function duplicatePage(
  sourcePage: Page,
  params: DuplicatePageParams,
  userId: UserId,
  options?: {
    getAllPages?: (projectId: ProjectId) => Array<{
      id: PageId;
      path: PagePath;
      parentId: PageId | null;
      order: number;
    }>;
  },
): Result<
  Page,
  ValidationError<unknown> | BusinessRuleViolationError | RepositoryError
> {
  return validate(duplicatePageParamsSchema, params).andThen(
    (validatedParams) => {
      if (validatedParams.sourcePageId === sourcePage.id) {
        return err(
          new BusinessRuleViolationError(
            "Cannot duplicate page to itself",
            "CANNOT_DUPLICATE_SELF",
          ),
        );
      }

      const now = new Date();
      const pageId = generatePageId();
      const normalizedPath = normalizePath(validatedParams.newPath);

      // Check if path is reserved
      if (isReservedPath(normalizedPath)) {
        return err(
          new RepositoryError(
            `Invalid path "${normalizedPath}": path is reserved`,
            "INVALID_PATH",
          ),
        );
      }

      // Calculate order for new page
      let order = 0;
      if (options?.getAllPages) {
        order =
          getMaxOrderInParent(
            sourcePage.parentId ?? null,
            options.getAllPages,
            sourcePage.projectId,
          ) + 1;
      }

      const duplicatedPage: Page = {
        ...sourcePage,
        id: pageId,
        name: validatedParams.newName,
        path: normalizedPath,
        order,
        status: "draft",
        content: validatedParams.copyContent ? sourcePage.content : null,
        currentVersionId: null, // Will be set when first version is created
        publishedVersionId: null,
        lastPublishedAt: null,
        lastActivityAt: now,
        viewCount: 0,
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        createdBy: userId,
        updatedBy: userId,
        createdAt: now,
        updatedAt: now,
      };

      return validate(pageSchema, duplicatedPage);
    },
  );
}

// =============================================================================
// Page Version Entity Operations
// =============================================================================

export function reconstructPageVersion(
  data: unknown,
): Result<PageVersion, ValidationError<unknown>> {
  return validate(pageVersionSchema, data);
}

export function createPageVersion(
  pageId: PageId,
  params: CreatePageVersionParams,
  userId: UserId,
  nextVersionNumber: number,
): Result<PageVersion, ValidationError<unknown>> {
  return validate(createPageVersionParamsSchema, params).andThen(
    (validatedParams) => {
      const now = new Date();
      const versionId = generatePageVersionId();

      // Calculate content metadata
      const wordCount = calculateWordCount(validatedParams.content);
      const characterCount = calculateCharacterCount(validatedParams.content);
      const estimatedReadTime = estimateReadingTime(wordCount);
      const checksum = generateContentChecksum(validatedParams.content);

      const version: PageVersion = {
        id: versionId,
        pageId,
        versionNumber: nextVersionNumber,
        title: validatedParams.title || `Version ${nextVersionNumber}`,
        content: validatedParams.content,
        metadata: {
          wordCount,
          characterCount,
          estimatedReadTime,
          lastEditedBy: userId,
          editReason: validatedParams.reason || null,
          checksum,
        },
        publishedAt: validatedParams.autoPublish ? now : null,
        isPublished: validatedParams.autoPublish,
        createdBy: userId,
        createdAt: now,
        updatedAt: now,
      };

      return validate(pageVersionSchema, version);
    },
  );
}

export function restorePageVersion(
  page: Page,
  version: PageVersion,
  params: RestorePageVersionParams,
  userId: UserId,
): Result<
  { page: Page; newVersion?: PageVersion },
  ValidationError<unknown> | BusinessRuleViolationError
> {
  return validate(restorePageVersionParamsSchema, params).andThen(
    (validatedParams) => {
      const canEditResult = canEditPage(page);
      if (canEditResult.isErr()) {
        return err(canEditResult.error);
      }

      if (validatedParams.versionId !== version.id) {
        return err(
          new BusinessRuleViolationError(
            `Cannot restore version ${validatedParams.versionId}: version ID mismatch`,
            "VERSION_MISMATCH",
          ),
        );
      }

      let newVersion: PageVersion | undefined;
      let currentVersionId = version.id;

      // Create new version if requested
      if (validatedParams.createNewVersion) {
        const versionId = generatePageVersionId();
        const now = new Date();
        const nextVersionNumber = 1; // Should be calculated based on existing versions

        newVersion = {
          id: versionId,
          pageId: page.id,
          versionNumber: nextVersionNumber,
          title: `Restored from v${version.versionNumber}`,
          content: version.content,
          metadata: {
            wordCount: version.metadata?.wordCount || 0,
            characterCount: version.metadata?.characterCount || 0,
            estimatedReadTime: version.metadata?.estimatedReadTime || 0,
            lastEditedBy: userId,
            editReason:
              validatedParams.reason ||
              `Restored from version ${version.versionNumber}`,
            checksum: version.metadata?.checksum || null,
          },
          publishedAt: null,
          isPublished: false,
          createdBy: userId,
          createdAt: now,
          updatedAt: now,
        };

        currentVersionId = versionId;
      }

      const restoredPage: Page = {
        ...page,
        content: version.content,
        currentVersionId,
        updatedBy: userId,
        updatedAt: new Date(),
        lastActivityAt: new Date(),
      };

      return validate(pageSchema, restoredPage).andThen((validatedPage) => {
        if (newVersion) {
          return validate(pageVersionSchema, newVersion).map(
            (validatedVersion) => ({
              page: validatedPage,
              newVersion: validatedVersion,
            }),
          );
        }
        return ok({ page: validatedPage });
      });
    },
  );
}

// =============================================================================
// Page Node Operations (for tree representation)
// =============================================================================

export function createPageNode(
  page: Page,
  level: number,
  hasChildren: boolean,
  childCount: number,
): Result<PageNode, ValidationError<unknown>> {
  const node: PageNode = {
    id: page.id,
    name: page.name,
    path: page.path,
    status: page.status,
    type: page.type,
    parentId: page.parentId,
    order: page.order,
    level,
    hasChildren,
    childCount,
    isHomePage: page.config?.route?.isHomePage ?? false,
    isNotFoundPage: page.config?.route?.isNotFoundPage ?? false,
    publishedAt: page.lastPublishedAt,
    updatedAt: page.updatedAt,
  };

  return validate(pageNodeSchema, node);
}

// =============================================================================
// Business Rule Validators
// =============================================================================

export function canPublishPage(
  page: Page,
): Result<true, BusinessRuleViolationError> {
  if (page.isDeleted) {
    return err(
      new BusinessRuleViolationError(
        "Cannot publish: page is deleted",
        "PAGE_DELETED",
      ),
    );
  }

  if (page.status === "suspended") {
    return err(
      new BusinessRuleViolationError(
        "Cannot publish: page is suspended",
        "PAGE_SUSPENDED",
      ),
    );
  }

  if (page.status === "archived") {
    return err(
      new BusinessRuleViolationError(
        "Cannot publish: page is archived",
        "PAGE_ARCHIVED",
      ),
    );
  }

  if (page.config?.isLocked) {
    return err(
      new BusinessRuleViolationError(
        `Cannot publish: ${page.config.lockReason || "page is locked"}`,
        "PAGE_LOCKED",
      ),
    );
  }

  if (!page.content && !page.currentVersionId) {
    return err(
      new BusinessRuleViolationError(
        "Cannot publish: page has no content",
        "NO_CONTENT",
      ),
    );
  }

  if (
    page.config?.publication?.requiresApproval &&
    !page.config.publication.approvedAt
  ) {
    return err(
      new BusinessRuleViolationError(
        `Page ${page.id} requires approval`,
        "APPROVAL_REQUIRED",
      ),
    );
  }

  return ok(true);
}

export function canEditPage(
  page: Page,
): Result<true, BusinessRuleViolationError> {
  if (page.isDeleted) {
    return err(
      new BusinessRuleViolationError(
        "Cannot edit: page is deleted",
        "PAGE_DELETED",
      ),
    );
  }

  if (page.status === "suspended") {
    return err(
      new BusinessRuleViolationError(
        "Cannot edit: page is suspended",
        "PAGE_SUSPENDED",
      ),
    );
  }

  if (page.config?.isLocked) {
    return err(
      new BusinessRuleViolationError(
        `Cannot edit: ${page.config.lockReason || "page is locked"}`,
        "PAGE_LOCKED",
      ),
    );
  }

  return ok(true);
}

export function canDeletePage(
  page: Page,
): Result<true, BusinessRuleViolationError> {
  if (page.isDeleted) {
    return err(
      new BusinessRuleViolationError(
        "Cannot delete: page is already deleted",
        "PAGE_ALREADY_DELETED",
      ),
    );
  }

  if (page.config?.route?.isHomePage) {
    return err(
      new BusinessRuleViolationError(
        "Cannot delete: cannot delete home page",
        "CANNOT_DELETE_HOME_PAGE",
      ),
    );
  }

  if (page.config?.isLocked) {
    return err(
      new BusinessRuleViolationError(
        `Cannot delete: ${page.config.lockReason || "page is locked"}`,
        "PAGE_LOCKED",
      ),
    );
  }

  return ok(true);
}

export function canArchivePage(
  page: Page,
): Result<true, BusinessRuleViolationError> {
  if (page.isDeleted) {
    return err(
      new BusinessRuleViolationError(
        "Cannot archive: page is deleted",
        "PAGE_DELETED",
      ),
    );
  }

  if (page.status === "archived") {
    return err(
      new BusinessRuleViolationError(
        "Cannot archive: page is already archived",
        "PAGE_ALREADY_ARCHIVED",
      ),
    );
  }

  return ok(true);
}

export function canAccessPage(
  page: Page,
  userId: UserId,
): Result<true, AccessControlError> {
  if (page.isDeleted) {
    return err(
      new AccessControlError(
        `User ${userId} cannot access page ${page.id}: page is deleted`,
        "ACCESS_DENIED",
      ),
    );
  }

  // Check if user is the creator or has been granted access
  if (page.createdBy !== userId) {
    // In a real implementation, check for shared access or organization membership
    return err(
      new AccessControlError(
        `User ${userId} cannot access page ${page.id}`,
        "ACCESS_DENIED",
      ),
    );
  }

  return ok(true);
}

// =============================================================================
// Status Checkers
// =============================================================================

export function isPagePublished(page: Page): boolean {
  return page.status === "published" && page.publishedVersionId !== null;
}

export function isPageArchived(page: Page): boolean {
  return page.status === "archived";
}

export function isPageDeleted(page: Page): boolean {
  return page.isDeleted || page.deletedAt !== null;
}

export function isPageOwner(page: Page, userId: UserId): boolean {
  return page.createdBy === userId;
}

export function isPageLocked(page: Page): boolean {
  return page.config?.isLocked === true;
}

export function hasPageContent(page: Page): boolean {
  return page.content !== null && Object.keys(page.content || {}).length > 0;
}

export function isHomePage(page: Page): boolean {
  return page.config?.route?.isHomePage === true;
}

export function isNotFoundPage(page: Page): boolean {
  return page.config?.route?.isNotFoundPage === true;
}

// =============================================================================
// Utility Functions
// =============================================================================

export function incrementViewCount(
  page: Page,
): Result<Page, ValidationError<unknown>> {
  const updatedPage: Page = {
    ...page,
    viewCount: page.viewCount + 1,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage);
}

export function updateLastActivity(
  page: Page,
  userId: UserId,
): Result<Page, ValidationError<unknown>> {
  const updatedPage: Page = {
    ...page,
    lastActivityAt: new Date(),
    updatedBy: userId,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage);
}
