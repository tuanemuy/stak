import { err, ok, type Result } from "neverthrow";
import {
  ALLOWED_FORMATS,
  FILE_SIZE_LIMITS,
  type ImageUrl,
  type UploadFile,
} from "@/core/domain/imageUpload/valueObject";
import type { Project } from "@/core/domain/project/entity";
import { updateProjectFavicon } from "@/core/domain/project/entity";
import {
  faviconUrlSchema,
  type ProjectId,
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

export type UploadFaviconInput = {
  projectId: ProjectId;
  userId: UserId;
  file: UploadFile;
};

export type UploadFaviconOutput = Project;

export async function uploadFavicon(
  context: Context,
  input: UploadFaviconInput,
): Promise<
  Result<
    UploadFaviconOutput,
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

  // Upload favicon
  const uploadResult = await context.imageUploadService.upload(input.file, {
    type: "favicon",
    maxSize: FILE_SIZE_LIMITS.favicon,
    allowedFormats: ALLOWED_FORMATS.favicon,
    projectId: input.projectId,
  });
  if (uploadResult.isErr()) {
    return err(uploadResult.error);
  }

  const imageUrl = uploadResult.value;

  // Validate that the uploaded URL is a valid favicon URL
  const faviconUrlResult = faviconUrlSchema.safeParse(imageUrl);
  if (!faviconUrlResult.success) {
    // Cleanup uploaded image if validation fails
    await context.imageUploadService.delete(imageUrl);
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_INPUT,
        "Uploaded file does not result in a valid favicon URL",
      ),
    );
  }
  const faviconUrl = faviconUrlResult.data;

  // Update favicon
  const updateResult = updateProjectFavicon(project, faviconUrl);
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

    // Delete old favicon if exists (outside transaction - fire and forget)
    if (project.favicon) {
      context.imageUploadService
        .delete(project.favicon as unknown as ImageUrl)
        .catch((error) => {
          console.error("Failed to delete old favicon:", error);
        });
    }

    return ok(savedProject);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to upload favicon",
        error,
      ),
    );
  }
}
