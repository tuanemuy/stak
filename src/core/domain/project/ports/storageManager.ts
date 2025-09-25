import type { Result } from "neverthrow";
import type { ResourceError } from "../error";
import type { ProjectId } from "../valueObject";

// =============================================================================
// Storage Types
// =============================================================================

export interface StorageFile {
  id: string;
  projectId: ProjectId;
  filename: string;
  originalName: string;
  path: string;
  size: number; // bytes
  mimeType: string;
  url: string;
  thumbnailUrl?: string;
  metadata: Record<string, unknown>;
  uploadedAt: Date;
  lastModified: Date;
}

export interface StorageFolder {
  path: string;
  name: string;
  fileCount: number;
  totalSize: number; // bytes
  createdAt: Date;
  lastModified: Date;
}

export interface UploadOptions {
  folder?: string;
  generateThumbnail?: boolean;
  optimizeImage?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0-100
  metadata?: Record<string, unknown>;
  allowedMimeTypes?: string[];
}

export interface ImageOptimizationOptions {
  format?: "jpeg" | "png" | "webp" | "avif";
  quality?: number; // 0-100
  width?: number;
  height?: number;
  fit?: "cover" | "contain" | "fill" | "inside" | "outside";
  background?: string; // hex color
}

export interface StorageQuota {
  projectId: ProjectId;
  used: number; // bytes
  limit: number; // bytes
  fileCount: number;
  fileLimit: number;
  largestFile?: {
    filename: string;
    size: number;
    path: string;
  };
}

export interface StorageUsage {
  totalSize: number; // bytes
  fileCount: number;
  folderCount: number;
  byMimeType: Record<string, { count: number; size: number }>;
  byFolder: Record<string, { count: number; size: number }>;
  recentFiles: StorageFile[];
  largestFiles: StorageFile[];
}

// =============================================================================
// Storage Manager Interface
// =============================================================================

export interface StorageManager {
  // ==========================================================================
  // File Upload Operations
  // ==========================================================================

  /**
   * Upload a single file
   */
  uploadFile(
    projectId: ProjectId,
    file: Buffer | Uint8Array,
    filename: string,
    options?: UploadOptions,
  ): Promise<Result<StorageFile, ResourceError>>;

  /**
   * Upload multiple files
   */
  uploadFiles(
    projectId: ProjectId,
    files: Array<{ file: Buffer | Uint8Array; filename: string }>,
    options?: UploadOptions,
  ): Promise<Result<StorageFile[], ResourceError>>;

  /**
   * Upload file from URL
   */
  uploadFromUrl(
    projectId: ProjectId,
    url: string,
    filename?: string,
    options?: UploadOptions,
  ): Promise<Result<StorageFile, ResourceError>>;

  // ==========================================================================
  // File Operations
  // ==========================================================================

  /**
   * Get file metadata
   */
  getFile(fileId: string): Promise<Result<StorageFile | null, ResourceError>>;

  /**
   * Get file content as buffer
   */
  getFileContent(fileId: string): Promise<Result<Buffer, ResourceError>>;

  /**
   * Update file metadata
   */
  updateFile(
    fileId: string,
    updates: {
      filename?: string;
      metadata?: Record<string, unknown>;
    },
  ): Promise<Result<StorageFile, ResourceError>>;

  /**
   * Move file to different folder
   */
  moveFile(
    fileId: string,
    targetPath: string,
  ): Promise<Result<StorageFile, ResourceError>>;

  /**
   * Copy file to another project
   */
  copyFile(
    fileId: string,
    targetProjectId: ProjectId,
    targetPath?: string,
  ): Promise<Result<StorageFile, ResourceError>>;

  /**
   * Delete file
   */
  deleteFile(fileId: string): Promise<Result<void, ResourceError>>;

  /**
   * Delete multiple files
   */
  deleteFiles(fileIds: string[]): Promise<Result<number, ResourceError>>;

  // ==========================================================================
  // Folder Operations
  // ==========================================================================

  /**
   * List files and folders in a directory
   */
  listDirectory(
    projectId: ProjectId,
    folderPath?: string,
    options?: {
      recursive?: boolean;
      includeFiles?: boolean;
      includeFolders?: boolean;
      mimeTypeFilter?: string[];
      sortBy?: "name" | "size" | "modified";
      sortOrder?: "asc" | "desc";
      limit?: number;
      offset?: number;
    },
  ): Promise<
    Result<
      {
        files: StorageFile[];
        folders: StorageFolder[];
        totalCount: number;
        totalSize: number;
      },
      ResourceError
    >
  >;

  /**
   * Create folder
   */
  createFolder(
    projectId: ProjectId,
    folderPath: string,
  ): Promise<Result<StorageFolder, ResourceError>>;

  /**
   * Delete folder and all its contents
   */
  deleteFolder(
    projectId: ProjectId,
    folderPath: string,
    recursive?: boolean,
  ): Promise<
    Result<{ deletedFiles: number; deletedFolders: number }, ResourceError>
  >;

  /**
   * Move folder
   */
  moveFolder(
    projectId: ProjectId,
    sourcePath: string,
    targetPath: string,
  ): Promise<Result<StorageFolder, ResourceError>>;

  // ==========================================================================
  // Image Processing
  // ==========================================================================

  /**
   * Generate thumbnail for image
   */
  generateThumbnail(
    fileId: string,
    options: {
      width: number;
      height: number;
      format?: "jpeg" | "png" | "webp";
      quality?: number;
    },
  ): Promise<Result<{ url: string; size: number }, ResourceError>>;

  /**
   * Optimize image
   */
  optimizeImage(
    fileId: string,
    options: ImageOptimizationOptions,
  ): Promise<Result<StorageFile, ResourceError>>;

  /**
   * Resize image
   */
  resizeImage(
    fileId: string,
    width: number,
    height: number,
    options?: {
      fit?: "cover" | "contain" | "fill";
      quality?: number;
    },
  ): Promise<Result<StorageFile, ResourceError>>;

  // ==========================================================================
  // Storage Management
  // ==========================================================================

  /**
   * Get storage quota for project
   */
  getStorageQuota(
    projectId: ProjectId,
  ): Promise<Result<StorageQuota, ResourceError>>;

  /**
   * Get detailed storage usage statistics
   */
  getStorageUsage(
    projectId: ProjectId,
  ): Promise<Result<StorageUsage, ResourceError>>;

  /**
   * Clean up unused files (orphaned files not referenced by any content)
   */
  cleanupUnusedFiles(
    projectId: ProjectId,
    olderThan?: Date,
  ): Promise<
    Result<{ deletedCount: number; freedSpace: number }, ResourceError>
  >;

  /**
   * Clean up temporary files
   */
  cleanupTempFiles(
    projectId: ProjectId,
  ): Promise<
    Result<{ deletedCount: number; freedSpace: number }, ResourceError>
  >;

  // ==========================================================================
  // URL Generation
  // ==========================================================================

  /**
   * Generate signed URL for temporary access
   */
  generateSignedUrl(
    fileId: string,
    options: {
      expiresIn: number; // seconds
      operation?: "read" | "write";
      contentType?: string;
    },
  ): Promise<Result<string, ResourceError>>;

  /**
   * Generate public URL for file
   */
  generatePublicUrl(fileId: string): Promise<Result<string, ResourceError>>;

  /**
   * Generate CDN URL with optimization parameters
   */
  generateCDNUrl(
    fileId: string,
    options?: {
      width?: number;
      height?: number;
      format?: "auto" | "jpeg" | "png" | "webp" | "avif";
      quality?: number;
      fit?: "cover" | "contain" | "fill";
    },
  ): Promise<Result<string, ResourceError>>;

  // ==========================================================================
  // Search and Discovery
  // ==========================================================================

  /**
   * Search files by name, content, or metadata
   */
  searchFiles(
    projectId: ProjectId,
    query: string,
    options?: {
      mimeTypeFilter?: string[];
      folderPath?: string;
      dateRange?: { from: Date; to: Date };
      sizeRange?: { min: number; max: number };
      limit?: number;
      offset?: number;
    },
  ): Promise<
    Result<
      {
        files: StorageFile[];
        totalCount: number;
      },
      ResourceError
    >
  >;

  /**
   * Find duplicate files
   */
  findDuplicateFiles(
    projectId: ProjectId,
    strategy?: "hash" | "name" | "size",
  ): Promise<
    Result<
      Array<{
        originalFile: StorageFile;
        duplicates: StorageFile[];
        savings: number; // bytes that could be saved
      }>,
      ResourceError
    >
  >;

  /**
   * Get file usage in project content
   */
  getFileUsage(fileId: string): Promise<
    Result<
      {
        isUsed: boolean;
        usageCount: number;
        references: Array<{
          type: "page" | "component" | "style";
          id: string;
          name: string;
        }>;
      },
      ResourceError
    >
  >;
}
