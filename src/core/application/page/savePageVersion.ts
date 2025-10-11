import { err, ok, type Result } from "neverthrow";
import { createPageVersion, type PageVersion } from "@/core/domain/page/entity";
import type { PageId, VersionNumber } from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type SavePageVersionInput = {
  pageId: PageId;
  userId: UserId;
  description?: string;
};

export type SavePageVersionOutput = PageVersion;

export async function savePageVersion(
  context: Context,
  input: SavePageVersionInput,
): Promise<
  Result<
    SavePageVersionOutput,
    ApplicationError | RepositoryError | ValidationError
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
        "You don't have permission to save version for this page",
      ),
    );
  }

  const latestVersionResult =
    await context.pageVersionRepository.getLatestVersionNumber(input.pageId);
  if (latestVersionResult.isErr()) {
    return err(latestVersionResult.error);
  }

  const versionNumber = ((latestVersionResult.value ?? 0) + 1) as VersionNumber;

  const versionResult = createPageVersion({
    pageId: input.pageId,
    versionNumber,
    content: page.content,
    metadata: {
      saveType: "manual",
      ...(input.description && { description: input.description }),
    },
  });

  if (versionResult.isErr()) {
    return err(versionResult.error);
  }

  const version = versionResult.value;

  try {
    const savedVersion = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.pageVersionRepository.save(version);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      return saveResult.value;
    });

    return ok(savedVersion);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to save page version",
        error,
      ),
    );
  }
}
