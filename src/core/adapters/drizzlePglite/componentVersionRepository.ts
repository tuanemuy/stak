import { and, desc, eq, lt, sql } from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import {
  type ComponentVersion,
  type JsonValue,
  reconstructComponentVersion,
} from "@/core/domain/component/entity";
import type {
  PaginatedResult,
  Pagination,
} from "@/core/domain/component/ports/componentRepository";
import type { ComponentVersionRepository } from "@/core/domain/component/ports/componentVersionRepository";
import type {
  ComponentId,
  ComponentVersionId,
  SaveType,
  VersionMetadata,
} from "@/core/domain/component/valueObject";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { Executor } from "./client";
import { componentVersions } from "./schema";

export class DrizzlePgliteComponentVersionRepository
  implements ComponentVersionRepository
{
  constructor(private readonly executor: Executor) {}

  async findByComponentId(
    componentId: ComponentId,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<ComponentVersion>, RepositoryError>> {
    try {
      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 20;
      const offset = (page - 1) * limit;

      const [items, countResult] = await Promise.all([
        this.executor
          .select()
          .from(componentVersions)
          .where(eq(componentVersions.componentId, componentId))
          .orderBy(desc(componentVersions.versionNumber))
          .limit(limit)
          .offset(offset),
        this.executor
          .select({ count: sql<number>`count(*)::int` })
          .from(componentVersions)
          .where(eq(componentVersions.componentId, componentId)),
      ]);

      const reconstructedItems: ComponentVersion[] = [];
      for (const item of items) {
        const metadata: VersionMetadata = {
          saveType: item.saveType as "auto" | "manual",
          ...(item.description && { description: item.description }),
        };

        const reconstructed = reconstructComponentVersion({
          id: item.id,
          componentId: item.componentId,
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
          "Failed to find component versions",
          error,
        ),
      );
    }
  }

  async findById(
    id: ComponentVersionId,
  ): Promise<Result<ComponentVersion | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(componentVersions)
        .where(eq(componentVersions.id, id))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      const item = result[0];
      const metadata: VersionMetadata = {
        saveType: item.saveType as "auto" | "manual",
        ...(item.description && { description: item.description }),
      };

      return reconstructComponentVersion({
        id: item.id,
        componentId: item.componentId,
        versionNumber: item.versionNumber,
        content: item.content as JsonValue,
        metadata,
        createdAt: item.createdAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct component version",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find component version by id",
          error,
        ),
      );
    }
  }

  async save(
    version: ComponentVersion,
  ): Promise<Result<ComponentVersion, RepositoryError>> {
    try {
      const result = await this.executor
        .insert(componentVersions)
        .values({
          id: version.id,
          componentId: version.componentId,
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
            "Failed to save component version",
          ),
        );
      }

      const item = result[0];
      const metadata: VersionMetadata = {
        saveType: item.saveType as "auto" | "manual",
        ...(item.description && { description: item.description }),
      };

      return reconstructComponentVersion({
        id: item.id,
        componentId: item.componentId,
        versionNumber: item.versionNumber,
        content: item.content as JsonValue,
        metadata,
        createdAt: item.createdAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct saved component version",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save component version",
          error,
        ),
      );
    }
  }

  async getLatestVersionNumber(
    componentId: ComponentId,
  ): Promise<Result<number, RepositoryError>> {
    try {
      const result = await this.executor
        .select({ versionNumber: componentVersions.versionNumber })
        .from(componentVersions)
        .where(eq(componentVersions.componentId, componentId))
        .orderBy(desc(componentVersions.versionNumber))
        .limit(1);

      if (result.length === 0) {
        return ok(0);
      }

      return ok(result[0].versionNumber);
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
    componentId: ComponentId,
  ): Promise<Result<number, RepositoryError>> {
    try {
      const result = await this.executor
        .select({ count: sql<number>`count(*)::int` })
        .from(componentVersions)
        .where(
          and(
            eq(componentVersions.componentId, componentId),
            eq(componentVersions.saveType, "auto"),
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
    componentId: ComponentId,
    keepCount: number,
    saveType: SaveType,
  ): Promise<Result<void, RepositoryError>> {
    try {
      // Get the version number threshold (versions older than this will be deleted)
      // offset(keepCount - 1) gives us the keepCount-th version (1-indexed)
      // Everything with versionNumber <= this threshold will be kept
      const thresholdResult = await this.executor
        .select({ versionNumber: componentVersions.versionNumber })
        .from(componentVersions)
        .where(
          and(
            eq(componentVersions.componentId, componentId),
            eq(componentVersions.saveType, saveType),
          ),
        )
        .orderBy(desc(componentVersions.versionNumber))
        .limit(1)
        .offset(keepCount - 1);

      if (thresholdResult.length === 0) {
        // Not enough versions to delete
        return ok(undefined);
      }

      const threshold = thresholdResult[0].versionNumber;

      await this.executor
        .delete(componentVersions)
        .where(
          and(
            eq(componentVersions.componentId, componentId),
            eq(componentVersions.saveType, saveType),
            lt(componentVersions.versionNumber, threshold),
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
