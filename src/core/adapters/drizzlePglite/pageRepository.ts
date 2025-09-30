import {
  and,
  asc,
  desc,
  eq,
  ilike,
  isNull,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import {
  type JsonValue,
  type Page,
  reconstructPage,
} from "@/core/domain/page/entity";
import type {
  PageFilter,
  PageRepository,
  PaginatedResult,
  Pagination,
} from "@/core/domain/page/ports/pageRepository";
import type { PageId, PagePath } from "@/core/domain/page/valueObject";
import type { ProjectId } from "@/core/domain/project/valueObject";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { Executor } from "./client";
import { pages } from "./schema";

export class DrizzlePglitePageRepository implements PageRepository {
  constructor(private readonly executor: Executor) {}

  async findById(id: PageId): Promise<Result<Page | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(pages)
        .where(eq(pages.id, id))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      return reconstructPage({
        id: result[0].id,
        projectId: result[0].projectId,
        name: result[0].name,
        path: result[0].path,
        content: result[0].content as JsonValue,
        title: result[0].title,
        description: result[0].description,
        thumbnail: result[0].thumbnail,
        parentPageId: result[0].parentPageId,
        order: result[0].order,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct page",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find page by id",
          error,
        ),
      );
    }
  }

  async findByProjectId(
    projectId: ProjectId,
    filter?: PageFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Page>, RepositoryError>> {
    try {
      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 20;
      const offset = (page - 1) * limit;

      // Build WHERE conditions
      const conditions = [eq(pages.projectId, projectId)];

      if (filter?.query) {
        const queryCondition = or(
          ilike(pages.name, `%${filter.query}%`),
          ilike(pages.path, `%${filter.query}%`),
        );
        if (queryCondition) {
          conditions.push(queryCondition);
        }
      }

      // Build ORDER BY
      type OrderByType = SQL<unknown>;
      let orderBy: OrderByType;
      const sortBy = filter?.sortBy ?? "order";
      const sortOrder = filter?.sortOrder ?? "asc";

      switch (sortBy) {
        case "name":
          orderBy = sortOrder === "asc" ? asc(pages.name) : desc(pages.name);
          break;
        case "createdAt":
          orderBy =
            sortOrder === "asc" ? asc(pages.createdAt) : desc(pages.createdAt);
          break;
        case "updatedAt":
          orderBy =
            sortOrder === "asc" ? asc(pages.updatedAt) : desc(pages.updatedAt);
          break;
        case "order":
          orderBy = sortOrder === "asc" ? asc(pages.order) : desc(pages.order);
          break;
      }

      // Execute query
      const [items, countResult] = await Promise.all([
        this.executor
          .select()
          .from(pages)
          .where(and(...conditions))
          .orderBy(orderBy)
          .limit(limit)
          .offset(offset),
        this.executor
          .select({ count: sql<number>`count(*)::int` })
          .from(pages)
          .where(and(...conditions)),
      ]);

      const reconstructedItems: Page[] = [];
      for (const item of items) {
        const reconstructed = reconstructPage({
          id: item.id,
          projectId: item.projectId,
          name: item.name,
          path: item.path,
          content: item.content as JsonValue,
          title: item.title,
          description: item.description,
          thumbnail: item.thumbnail,
          parentPageId: item.parentPageId,
          order: item.order,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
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
          "Failed to find pages by project",
          error,
        ),
      );
    }
  }

  async findByPath(
    projectId: ProjectId,
    path: PagePath,
  ): Promise<Result<Page | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(pages)
        .where(and(eq(pages.projectId, projectId), eq(pages.path, path)))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      return reconstructPage({
        id: result[0].id,
        projectId: result[0].projectId,
        name: result[0].name,
        path: result[0].path,
        content: result[0].content as JsonValue,
        title: result[0].title,
        description: result[0].description,
        thumbnail: result[0].thumbnail,
        parentPageId: result[0].parentPageId,
        order: result[0].order,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct page",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find page by path",
          error,
        ),
      );
    }
  }

  async findByParentPageId(
    parentPageId: PageId | null,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Page>, RepositoryError>> {
    try {
      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 20;
      const offset = (page - 1) * limit;

      const whereCondition =
        parentPageId === null
          ? isNull(pages.parentPageId)
          : eq(pages.parentPageId, parentPageId);

      const [items, countResult] = await Promise.all([
        this.executor
          .select()
          .from(pages)
          .where(whereCondition)
          .orderBy(asc(pages.order))
          .limit(limit)
          .offset(offset),
        this.executor
          .select({ count: sql<number>`count(*)::int` })
          .from(pages)
          .where(whereCondition),
      ]);

      const reconstructedItems: Page[] = [];
      for (const item of items) {
        const reconstructed = reconstructPage({
          id: item.id,
          projectId: item.projectId,
          name: item.name,
          path: item.path,
          content: item.content as JsonValue,
          title: item.title,
          description: item.description,
          thumbnail: item.thumbnail,
          parentPageId: item.parentPageId,
          order: item.order,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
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
          "Failed to find pages by parent",
          error,
        ),
      );
    }
  }

  async save(page: Page): Promise<Result<Page, RepositoryError>> {
    try {
      const result = await this.executor
        .insert(pages)
        .values({
          id: page.id,
          projectId: page.projectId,
          name: page.name,
          path: page.path,
          content: page.content,
          title: page.title,
          description: page.description,
          thumbnail: page.thumbnail,
          parentPageId: page.parentPageId,
          order: page.order,
          createdAt: page.createdAt,
          updatedAt: page.updatedAt,
        })
        .onConflictDoUpdate({
          target: pages.id,
          set: {
            projectId: page.projectId,
            name: page.name,
            path: page.path,
            content: page.content,
            title: page.title,
            description: page.description,
            thumbnail: page.thumbnail,
            parentPageId: page.parentPageId,
            order: page.order,
            updatedAt: page.updatedAt,
          },
        })
        .returning();

      if (!result[0]) {
        return err(
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to save page",
          ),
        );
      }

      return reconstructPage({
        id: result[0].id,
        projectId: result[0].projectId,
        name: result[0].name,
        path: result[0].path,
        content: result[0].content as JsonValue,
        title: result[0].title,
        description: result[0].description,
        thumbnail: result[0].thumbnail,
        parentPageId: result[0].parentPageId,
        order: result[0].order,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct saved page",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save page",
          error,
        ),
      );
    }
  }

  async delete(id: PageId): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor.delete(pages).where(eq(pages.id, id));
      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to delete page",
          error,
        ),
      );
    }
  }

  async deleteByProjectId(
    projectId: ProjectId,
  ): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor.delete(pages).where(eq(pages.projectId, projectId));
      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to delete pages by project",
          error,
        ),
      );
    }
  }

  async clearChildrenParentPageId(
    parentPageId: PageId,
  ): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor
        .update(pages)
        .set({ parentPageId: null })
        .where(eq(pages.parentPageId, parentPageId));
      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to clear children parent page ID",
          error,
        ),
      );
    }
  }

  async isPathUnique(
    projectId: ProjectId,
    path: PagePath,
    excludePageId?: PageId,
  ): Promise<Result<boolean, RepositoryError>> {
    try {
      const result = await this.executor
        .select({ id: pages.id })
        .from(pages)
        .where(
          excludePageId
            ? and(
                eq(pages.projectId, projectId),
                eq(pages.path, path),
                sql`${pages.id} != ${excludePageId}`,
              )
            : and(eq(pages.projectId, projectId), eq(pages.path, path)),
        )
        .limit(1);

      return ok(result.length === 0);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to check path uniqueness",
          error,
        ),
      );
    }
  }

  async hasCircularReference(
    pageId: PageId,
    parentPageId: PageId,
  ): Promise<Result<boolean, RepositoryError>> {
    try {
      // Check if parentPageId is in the ancestry chain of pageId
      let currentParentId: PageId | null = parentPageId;
      const visited = new Set<string>([pageId]);

      while (currentParentId) {
        if (visited.has(currentParentId)) {
          // Found a circular reference
          return ok(true);
        }

        visited.add(currentParentId);

        const result = await this.executor
          .select({ parentPageId: pages.parentPageId })
          .from(pages)
          .where(eq(pages.id, currentParentId))
          .limit(1);

        if (result.length === 0) {
          break;
        }

        currentParentId = result[0].parentPageId as PageId | null;
      }

      return ok(false);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to check circular reference",
          error,
        ),
      );
    }
  }

  async getMaxOrder(
    projectId: ProjectId,
  ): Promise<Result<number, RepositoryError>> {
    try {
      const result = await this.executor
        .select({ maxOrder: sql<number>`COALESCE(MAX(${pages.order}), -1)` })
        .from(pages)
        .where(eq(pages.projectId, projectId));

      return ok(result[0]?.maxOrder ?? -1);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to get max order",
          error,
        ),
      );
    }
  }
}
