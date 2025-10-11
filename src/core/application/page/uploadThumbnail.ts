import { err, ok, type Result } from "neverthrow";
import type { UploadFile } from "@/core/domain/imageUpload/valueObject";
import {
  ALLOWED_FORMATS,
  FILE_SIZE_LIMITS,
  imageUrlSchema,
} from "@/core/domain/imageUpload/valueObject";
import { type Page, updatePageThumbnail } from "@/core/domain/page/entity";
import {
  type PageId,
  pageThumbnailUrlSchema,
} from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type {
  ExternalServiceError,
  RepositoryError,
} from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UploadThumbnailInput = {
  pageId: PageId;
  userId: UserId;
  file: UploadFile;
};

export type UploadThumbnailOutput = Page;

export async function uploadThumbnail(
  context: Context,
  input: UploadThumbnailInput,
): Promise<
  Result<
    UploadThumbnailOutput,
    ApplicationError | RepositoryError | ValidationError | ExternalServiceError
  >
> {
  const pageResult = await context.pageRepository.findById(input.pageId);
  if (pageResult.isErr()) {
    return err(pageResult.error);
  }

  const page = pageResult.value;
  if (!page) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Page not found"),
    );
  }

  // Check project ownership
  const projectResult = await context.projectRepository.findById(
    page.projectId,
  );
  if (projectResult.isErr()) {
    return err(projectResult.error);
  }

  const project = projectResult.value;
  if (!project) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Project not found"),
    );
  }

  if (project.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to update this page",
      ),
    );
  }

  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot update page thumbnail in archived project",
      ),
    );
  }

  // Upload new thumbnail
  const uploadResult = await context.imageUploadService.upload(input.file, {
    type: "thumbnail",
    maxSize: FILE_SIZE_LIMITS.thumbnail,
    allowedFormats: ALLOWED_FORMATS.thumbnail,
    userId: input.userId,
    projectId: page.projectId,
  });

  if (uploadResult.isErr()) {
    return err(uploadResult.error);
  }

  const thumbnailUrlStr = uploadResult.value;

  // Validate thumbnail URL format
  const thumbnailValidation = pageThumbnailUrlSchema.safeParse(thumbnailUrlStr);
  if (!thumbnailValidation.success) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INTERNAL_ERROR,
        "Invalid thumbnail URL format",
      ),
    );
  }

  const thumbnailUrl = thumbnailValidation.data;

  // Update page with new thumbnail
  const updateResult = updatePageThumbnail(page, thumbnailUrl);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedPage } = updateResult.value;

  // Save page in transaction
  try {
    const savedPage = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.pageRepository.save(updatedPage);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      return saveResult.value;
    });

    // Delete old thumbnail if exists (outside transaction - fire and forget)
    if (page.thumbnail) {
      const oldThumbnailValidation = imageUrlSchema.safeParse(page.thumbnail);
      if (oldThumbnailValidation.success) {
        context.imageUploadService
          .delete(oldThumbnailValidation.data)
          .catch((error) => {
            console.error("Failed to delete old thumbnail:", error);
          });
      } else {
        console.error("Old thumbnail URL is invalid:", page.thumbnail);
      }
    }

    return ok(savedPage);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to upload thumbnail",
        error,
      ),
    );
  }
}
