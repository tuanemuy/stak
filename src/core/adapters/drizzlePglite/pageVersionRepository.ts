import { and, desc, eq, sql } from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import {
  type JsonValue,
  type PageVersion,
  reconstructPageVersion,
} from "@/core/domain/page/entity";
import type {
  PaginatedResult,
  Pagination,
} from "@/core/domain/page/ports/pageRepository";
import type { PageVersionRepository } from "@/core/domain/page/ports/pageVersionRepository";
import type {
  PageId,
  PageVersionId,
  SaveType,
  VersionMetadata,
  VersionNumber,
} from "@/core/domain/page/valueObject";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { Executor } from "./client";
import { pageVersions } from "./schema";

export class DrizzlePglitePageVersionRepository
  implements PageVersionRepository
{
  constructor(private readonly executor: Executor) {}

  async findByPageId(
    pageId: PageId,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<PageVersion>, RepositoryError>> {
    try {
      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 20;
      const offset = (page - 1) * limit;

      const [items, countResult] = await Promise.all([
        this.executor
          .select()
          .from(pageVersions)
          .where(eq(pageVersions.pageId, pageId))
          .orderBy(desc(pageVersions.versionNumber))
          .limit(limit)
          .offset(offset),
        this.executor
          .select({ count: sql<number>`count(*)::int` })
          .from(pageVersions)
          .where(eq(pageVersions.pageId, pageId)),
      ]);

      const reconstructedItems: PageVersion[] = [];
      for (const item of items) {
        const metadata: VersionMetadata = {
          saveType: item.saveType as "auto" | "manual",
          ...(item.description && { description: item.description }),
        };

        const reconstructed = reconstructPageVersion({
          id: item.id,
          pageId: item.pageId,
          versionNumber: item.versionNumber,
          content: item.content as JsonValue,
          metadata,
          createdAt: item.createdAt,
        });

        if (reconstructed.isOk()) {
          reconstructedItems.push(reconstructed.value);
        }
      }

      const total = countResult[0]?.count ?? 0;

      return ok({
        items: reconstructedItems,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find page versions",
          error,
        ),
      );
    }
  }

  async findById(
    id: PageVersionId,
  ): Promise<Result<PageVersion | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(pageVersions)
        .where(eq(pageVersions.id, id))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      const item = result[0];
      const metadata: VersionMetadata = {
        saveType: item.saveType as "auto" | "manual",
        ...(item.description && { description: item.description }),
      };

      return reconstructPageVersion({
        id: item.id,
        pageId: item.pageId,
        versionNumber: item.versionNumber,
        content: item.content as JsonValue,
        metadata,
        createdAt: item.createdAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct page version",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find page version by id",
          error,
        ),
      );
    }
  }

  async save(
    version: PageVersion,
  ): Promise<Result<PageVersion, RepositoryError>> {
    try {
      const result = await this.executor
        .insert(pageVersions)
        .values({
          id: version.id,
          pageId: version.pageId,
          versionNumber: version.versionNumber,
          content: version.content,
          saveType: version.metadata.saveType,
          description: version.metadata.description ?? null,
          createdAt: version.createdAt,
        })
        .returning();

      if (!result[0]) {
        return err(
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to save page version",
          ),
        );
      }

      const item = result[0];
      const metadata: VersionMetadata = {
        saveType: item.saveType as "auto" | "manual",
        ...(item.description && { description: item.description }),
      };

      return reconstructPageVersion({
        id: item.id,
        pageId: item.pageId,
        versionNumber: item.versionNumber,
        content: item.content as JsonValue,
        metadata,
        createdAt: item.createdAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct saved page version",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save page version",
          error,
        ),
      );
    }
  }

  async getLatestVersionNumber(
    pageId: PageId,
  ): Promise<Result<VersionNumber | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select({ versionNumber: pageVersions.versionNumber })
        .from(pageVersions)
        .where(eq(pageVersions.pageId, pageId))
        .orderBy(desc(pageVersions.versionNumber))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      return ok(result[0].versionNumber as VersionNumber);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to get latest version number",
          error,
        ),
      );
    }
  }

  async countAutoSaveVersions(
    pageId: PageId,
  ): Promise<Result<number, RepositoryError>> {
    try {
      const result = await this.executor
        .select({ count: sql<number>`count(*)::int` })
        .from(pageVersions)
        .where(
          and(
            eq(pageVersions.pageId, pageId),
            eq(pageVersions.saveType, "auto"),
          ),
        );

      return ok(result[0]?.count ?? 0);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to count auto save versions",
          error,
        ),
      );
    }
  }

  async deleteOldVersions(
    pageId: PageId,
    keepCount: number,
    saveType: SaveType,
  ): Promise<Result<void, RepositoryError>> {
    try {
      // Get the IDs of versions to keep (most recent keepCount versions by createdAt)
      const versionsToKeep = await this.executor
        .select({ id: pageVersions.id })
        .from(pageVersions)
        .where(
          and(
            eq(pageVersions.pageId, pageId),
            eq(pageVersions.saveType, saveType),
          ),
        )
        .orderBy(desc(pageVersions.createdAt))
        .limit(keepCount);

      if (versionsToKeep.length === 0) {
        return ok(undefined);
      }

      const keepIds = versionsToKeep.map((v) => v.id);

      // Delete versions that are not in the keep list
      await this.executor.delete(pageVersions).where(
        and(
          eq(pageVersions.pageId, pageId),
          eq(pageVersions.saveType, saveType),
          sql`${pageVersions.id} NOT IN (${sql.join(
            keepIds.map((id) => sql`${id}`),
            sql`, `,
          )})`,
        ),
      );

      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to delete old versions",
          error,
        ),
      );
    }
  }
}
