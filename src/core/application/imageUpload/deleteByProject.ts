import { err, ok, type Result } from "neverthrow";
import type { ProjectId } from "@/core/domain/project/valueObject";
import type { ExternalServiceError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type DeleteImagesByProjectInput = {
  projectId: ProjectId;
};

export type DeleteImagesByProjectOutput = {
  success: boolean;
};

export async function deleteByProject(
  context: Context,
  input: DeleteImagesByProjectInput,
): Promise<
  Result<DeleteImagesByProjectOutput, ApplicationError | ExternalServiceError>
> {
  const deleteResult = await context.imageUploadService.deleteByProject(
    input.projectId,
  );
  if (deleteResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to delete images by project",
        deleteResult.error,
      ),
    );
  }

  return ok({
    success: true,
  });
}
