import { err, ok, type Result } from "neverthrow";
import {
  createPageVersion,
  type JsonValue,
  type Page,
  updatePageContent as updateContent,
} from "@/core/domain/page/entity";
import type { PageId } from "@/core/domain/page/valueObject";
import { createVersionNumber } from "@/core/domain/page/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

const MAX_AUTO_SAVE_THRESHOLD = 60;
const MAX_AUTO_SAVE_VERSIONS = 50;

export type UpdatePageContentInput = {
  pageId: PageId;
  userId: UserId;
  content: JsonValue;
};

export type UpdatePageContentOutput = Page;

export async function updatePageContent(
  context: Context,
  input: UpdatePageContentInput,
): Promise<
  Result<
    UpdatePageContentOutput,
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
        "You don't have permission to update this page",
      ),
    );
  }

  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot update page in archived project",
      ),
    );
  }

  const updateResult = updateContent(page, input.content);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedPage } = updateResult.value;

  try {
    const savedPage = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.pageRepository.save(updatedPage);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // Create auto-save version
      const latestVersionResult =
        await txContext.pageVersionRepository.getLatestVersionNumber(
          input.pageId,
        );
      if (latestVersionResult.isErr()) {
        throw latestVersionResult.error;
      }

      const versionResult = createPageVersion({
        pageId: input.pageId,
        versionNumber: createVersionNumber(
          (latestVersionResult.value ?? 0) + 1,
        ),
        content: input.content,
        metadata: { saveType: "auto" },
      });

      if (versionResult.isErr()) {
        throw versionResult.error;
      }

      const saveVersionResult = await txContext.pageVersionRepository.save(
        versionResult.value,
      );
      if (saveVersionResult.isErr()) {
        throw saveVersionResult.error;
      }

      // Check if cleanup is needed
      const countResult =
        await txContext.pageVersionRepository.countAutoSaveVersions(
          input.pageId,
        );
      if (countResult.isErr()) {
        throw countResult.error;
      }

      if (countResult.value > MAX_AUTO_SAVE_THRESHOLD) {
        const cleanupResult =
          await txContext.pageVersionRepository.deleteOldVersions(
            input.pageId,
            MAX_AUTO_SAVE_VERSIONS,
            "auto",
          );
        if (cleanupResult.isErr()) {
          throw cleanupResult.error;
        }
      }

      return saveResult.value;
    });

    return ok(savedPage);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to update page content",
        error,
      ),
    );
  }
}
