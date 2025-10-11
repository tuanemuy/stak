import { err, ok, type Result } from "neverthrow";
import {
  createPageVersion,
  type Page,
  updatePageContent as updateContent,
} from "@/core/domain/page/entity";
import {
  createVersionNumber,
  type PageId,
  type PageVersionId,
} from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type RestorePageVersionInput = {
  pageId: PageId;
  versionId: PageVersionId;
  userId: UserId;
};

export type RestorePageVersionOutput = Page;

export async function restorePageVersion(
  context: Context,
  input: RestorePageVersionInput,
): Promise<
  Result<
    RestorePageVersionOutput,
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
        "You don't have permission to restore version for this page",
      ),
    );
  }

  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot restore page version in archived project",
      ),
    );
  }

  const versionResult = await context.pageVersionRepository.findById(
    input.versionId,
  );
  if (versionResult.isErr()) {
    return err(versionResult.error);
  }

  const version = versionResult.value;
  if (!version) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "Version not found"),
    );
  }

  if (version.pageId !== input.pageId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "Version does not belong to this page",
      ),
    );
  }

  const updateResult = updateContent(page, version.content);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedPage } = updateResult.value;

  // Get latest version number for creating restoration record
  const latestVersionResult =
    await context.pageVersionRepository.getLatestVersionNumber(input.pageId);
  if (latestVersionResult.isErr()) {
    return err(latestVersionResult.error);
  }

  const newVersionNumber = createVersionNumber(
    (latestVersionResult.value ?? 0) + 1,
  );

  try {
    const savedPage = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.pageRepository.save(updatedPage);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // Create restoration record version (manual save)
      const restorationVersionResult = createPageVersion({
        pageId: input.pageId,
        versionNumber: newVersionNumber,
        content: version.content,
        metadata: {
          saveType: "manual",
          description: `Restored from version ${version.versionNumber}`,
        },
      });

      if (restorationVersionResult.isErr()) {
        throw restorationVersionResult.error;
      }

      const saveVersionResult = await txContext.pageVersionRepository.save(
        restorationVersionResult.value,
      );
      if (saveVersionResult.isErr()) {
        throw saveVersionResult.error;
      }

      return saveResult.value;
    });

    return ok(savedPage);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to restore page version",
        error,
      ),
    );
  }
}
