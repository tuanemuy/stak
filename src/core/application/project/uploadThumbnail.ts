import { err, ok, type Result } from "neverthrow";
import {
  ALLOWED_FORMATS,
  FILE_SIZE_LIMITS,
  imageUrlSchema,
  type UploadFile,
} from "@/core/domain/imageUpload/valueObject";
import type { Project } from "@/core/domain/project/entity";
import { updateProjectThumbnail } from "@/core/domain/project/entity";
import {
  type ProjectId,
  thumbnailUrlSchema,
} from "@/core/domain/project/valueObject";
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
  projectId: ProjectId;
  userId: UserId;
  file: UploadFile;
};

export type UploadThumbnailOutput = Project;

export async function uploadThumbnail(
  context: Context,
  input: UploadThumbnailInput,
): Promise<
  Result<
    UploadThumbnailOutput,
    ApplicationError | RepositoryError | ValidationError | ExternalServiceError
  >
> {
  // Find project
  const projectResult = await context.projectRepository.findById(
    input.projectId,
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

  // Check ownership
  if (project.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to update this project",
      ),
    );
  }

  // Check if archived
  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_INPUT,
        "Cannot update archived project",
      ),
    );
  }

  // Upload thumbnail
  const uploadResult = await context.imageUploadService.upload(input.file, {
    type: "thumbnail",
    maxSize: FILE_SIZE_LIMITS.thumbnail,
    allowedFormats: ALLOWED_FORMATS.thumbnail,
    projectId: input.projectId,
  });
  if (uploadResult.isErr()) {
    return err(uploadResult.error);
  }

  const imageUrlStr = uploadResult.value;

  // Validate thumbnail URL format
  const thumbnailValidation = thumbnailUrlSchema.safeParse(imageUrlStr);
  if (!thumbnailValidation.success) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INTERNAL_ERROR,
        "Invalid thumbnail URL format",
      ),
    );
  }

  const thumbnailUrl = thumbnailValidation.data;

  // Update project with new thumbnail
  const updateResult = updateProjectThumbnail(project, thumbnailUrl);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedProject } = updateResult.value;

  // Save project in transaction
  try {
    const savedProject = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.projectRepository.save(updatedProject);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      return saveResult.value;
    });

    // Delete old thumbnail if exists (outside transaction - fire and forget)
    if (project.thumbnail) {
      const oldThumbnailValidation = imageUrlSchema.safeParse(
        project.thumbnail,
      );
      if (oldThumbnailValidation.success) {
        context.imageUploadService
          .delete(oldThumbnailValidation.data)
          .catch((error) => {
            console.error("Failed to delete old thumbnail:", error);
          });
      } else {
        console.error("Old thumbnail URL is invalid:", project.thumbnail);
      }
    }

    return ok(savedProject);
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
