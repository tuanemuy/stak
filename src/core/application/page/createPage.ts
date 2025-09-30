import { err, ok, type Result } from "neverthrow";
import {
  createPage as createPageEntity,
  createPageVersion,
  type Page,
} from "@/core/domain/page/entity";
import type {
  PageId,
  PageName,
  PagePath,
} from "@/core/domain/page/valueObject";
import {
  createPageOrder,
  createVersionNumber,
} from "@/core/domain/page/valueObject";
import type { ProjectId } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type CreatePageInput = {
  projectId: ProjectId;
  userId: UserId;
  name: PageName;
  path: PagePath;
  parentPageId: PageId | null;
};

export type CreatePageOutput = Page;

export async function createPage(
  context: Context,
  input: CreatePageInput,
): Promise<
  Result<CreatePageOutput, ApplicationError | RepositoryError | ValidationError>
> {
  // Check project ownership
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

  if (project.ownerId !== input.userId) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "You don't have permission to add pages to this project",
      ),
    );
  }

  if (project.status === "archived") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Cannot create page in archived project",
      ),
    );
  }

  // Check path uniqueness
  const pathUniqueResult = await context.pageRepository.isPathUnique(
    input.projectId,
    input.path,
  );
  if (pathUniqueResult.isErr()) {
    return err(pathUniqueResult.error);
  }
  if (!pathUniqueResult.value) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.CONFLICT,
        "Page path already exists in this project",
      ),
    );
  }

  // Check circular reference if parent page is specified
  if (input.parentPageId) {
    const parentResult = await context.pageRepository.findById(
      input.parentPageId,
    );
    if (parentResult.isErr()) {
      return err(parentResult.error);
    }

    const parentPage = parentResult.value;
    if (!parentPage || parentPage.projectId !== input.projectId) {
      return err(
        new ApplicationError(
          ApplicationErrorCode.NOT_FOUND,
          "Parent page not found",
        ),
      );
    }
  }

  // Get max order for the project
  const maxOrderResult = await context.pageRepository.getMaxOrder(
    input.projectId,
  );
  if (maxOrderResult.isErr()) {
    return err(maxOrderResult.error);
  }

  const pageResult = createPageEntity({
    projectId: input.projectId,
    name: input.name,
    path: input.path,
    parentPageId: input.parentPageId,
    order: createPageOrder(maxOrderResult.value + 1),
  });

  if (pageResult.isErr()) {
    return err(pageResult.error);
  }

  const { data: page, events } = pageResult.value;

  try {
    const savedPage = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.pageRepository.save(page);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      // Save initial version
      const initialVersionResult = createPageVersion({
        pageId: page.id,
        versionNumber: createVersionNumber(1),
        content: page.content,
        metadata: {
          saveType: "manual",
          description: "Initial version",
        },
      });

      if (initialVersionResult.isErr()) {
        throw initialVersionResult.error;
      }

      const saveVersionResult = await txContext.pageVersionRepository.save(
        initialVersionResult.value,
      );
      if (saveVersionResult.isErr()) {
        throw saveVersionResult.error;
      }

      // Outboxパターン: イベントをトランザクション内で保存
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }

      return saveResult.value;
    });

    return ok(savedPage);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to create page",
        error,
      ),
    );
  }
}
