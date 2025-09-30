import { and, asc, desc, eq, ilike, or, type SQL, sql } from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import {
  type Component,
  type JsonValue,
  reconstructComponent,
} from "@/core/domain/component/entity";
import type {
  ComponentFilter,
  ComponentRepository,
  PaginatedResult,
  Pagination,
} from "@/core/domain/component/ports/componentRepository";
import type { ComponentId } from "@/core/domain/component/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { Executor } from "./client";
import { components } from "./schema";

export class DrizzlePgliteComponentRepository implements ComponentRepository {
  constructor(private readonly executor: Executor) {}

  async findById(
    id: ComponentId,
  ): Promise<Result<Component | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(components)
        .where(eq(components.id, id))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      return reconstructComponent({
        id: result[0].id,
        ownerId: result[0].ownerId,
        name: result[0].name,
        description: result[0].description,
        category: result[0].category,
        tags: result[0].tags as string[],
        content: result[0].content as JsonValue,
        status: result[0].status,
        thumbnailUrl: result[0].thumbnailUrl,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct component",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find component by id",
          error,
        ),
      );
    }
  }

  async findByOwnerId(
    ownerId: UserId,
    filter?: ComponentFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Component>, RepositoryError>> {
    try {
      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 20;
      const offset = (page - 1) * limit;

      // Build WHERE conditions
      const conditions = [eq(components.ownerId, ownerId)];

      if (filter?.query) {
        const queryCondition = or(
          ilike(components.name, `%${filter.query}%`),
          ilike(components.description, `%${filter.query}%`),
        );
        if (queryCondition) {
          conditions.push(queryCondition);
        }
      }

      if (filter?.category) {
        conditions.push(eq(components.category, filter.category));
      }

      if (filter?.status) {
        conditions.push(eq(components.status, filter.status));
      }

      if (filter?.tags && filter.tags.length > 0) {
        // Check if any of the filter tags are in the component tags
        conditions.push(
          sql`${components.tags} ?| array[${sql.join(
            filter.tags.map((tag) => sql`${tag}`),
            sql`, `,
          )}]`,
        );
      }

      // Build ORDER BY
      type OrderByType = SQL<unknown>;
      let orderBy: OrderByType;
      const sortBy = filter?.sortBy ?? "updatedAt";
      const sortOrder = filter?.sortOrder ?? "desc";

      switch (sortBy) {
        case "name":
          orderBy =
            sortOrder === "asc" ? asc(components.name) : desc(components.name);
          break;
        case "createdAt":
          orderBy =
            sortOrder === "asc"
              ? asc(components.createdAt)
              : desc(components.createdAt);
          break;
        case "updatedAt":
          orderBy =
            sortOrder === "asc"
              ? asc(components.updatedAt)
              : desc(components.updatedAt);
          break;
      }

      // Execute query
      const [items, countResult] = await Promise.all([
        this.executor
          .select()
          .from(components)
          .where(and(...conditions))
          .orderBy(orderBy)
          .limit(limit)
          .offset(offset),
        this.executor
          .select({ count: sql<number>`count(*)::int` })
          .from(components)
          .where(and(...conditions)),
      ]);

      const reconstructedItems: Component[] = [];
      for (const item of items) {
        const reconstructed = reconstructComponent({
          id: item.id,
          ownerId: item.ownerId,
          name: item.name,
          description: item.description,
          category: item.category,
          tags: item.tags as string[],
          content: item.content as JsonValue,
          status: item.status,
          thumbnailUrl: item.thumbnailUrl,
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
          "Failed to find components by owner",
          error,
        ),
      );
    }
  }

  async findPublic(
    filter?: ComponentFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Component>, RepositoryError>> {
    try {
      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 20;
      const offset = (page - 1) * limit;

      // Build WHERE conditions
      const conditions = [eq(components.status, "public")];

      if (filter?.query) {
        const queryCondition = or(
          ilike(components.name, `%${filter.query}%`),
          ilike(components.description, `%${filter.query}%`),
        );
        if (queryCondition) {
          conditions.push(queryCondition);
        }
      }

      if (filter?.category) {
        conditions.push(eq(components.category, filter.category));
      }

      if (filter?.tags && filter.tags.length > 0) {
        conditions.push(
          sql`${components.tags} ?| array[${sql.join(
            filter.tags.map((tag) => sql`${tag}`),
            sql`, `,
          )}]`,
        );
      }

      // Build ORDER BY
      type OrderByType = SQL<unknown>;
      let orderBy: OrderByType;
      const sortBy = filter?.sortBy ?? "updatedAt";
      const sortOrder = filter?.sortOrder ?? "desc";

      switch (sortBy) {
        case "name":
          orderBy =
            sortOrder === "asc" ? asc(components.name) : desc(components.name);
          break;
        case "createdAt":
          orderBy =
            sortOrder === "asc"
              ? asc(components.createdAt)
              : desc(components.createdAt);
          break;
        case "updatedAt":
          orderBy =
            sortOrder === "asc"
              ? asc(components.updatedAt)
              : desc(components.updatedAt);
          break;
      }

      // Execute query
      const [items, countResult] = await Promise.all([
        this.executor
          .select()
          .from(components)
          .where(and(...conditions))
          .orderBy(orderBy)
          .limit(limit)
          .offset(offset),
        this.executor
          .select({ count: sql<number>`count(*)::int` })
          .from(components)
          .where(and(...conditions)),
      ]);

      const reconstructedItems: Component[] = [];
      for (const item of items) {
        const reconstructed = reconstructComponent({
          id: item.id,
          ownerId: item.ownerId,
          name: item.name,
          description: item.description,
          category: item.category,
          tags: item.tags as string[],
          content: item.content as JsonValue,
          status: item.status,
          thumbnailUrl: item.thumbnailUrl,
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
          "Failed to find public components",
          error,
        ),
      );
    }
  }

  async save(
    component: Component,
  ): Promise<Result<Component, RepositoryError>> {
    try {
      const result = await this.executor
        .insert(components)
        .values({
          id: component.id,
          ownerId: component.ownerId,
          name: component.name,
          description: component.description,
          category: component.category,
          tags: component.tags,
          content: component.content,
          status: component.status,
          thumbnailUrl: component.thumbnailUrl,
          createdAt: component.createdAt,
          updatedAt: component.updatedAt,
        })
        .onConflictDoUpdate({
          target: components.id,
          set: {
            ownerId: component.ownerId,
            name: component.name,
            description: component.description,
            category: component.category,
            tags: component.tags,
            content: component.content,
            status: component.status,
            thumbnailUrl: component.thumbnailUrl,
            updatedAt: component.updatedAt,
          },
        })
        .returning();

      if (!result[0]) {
        return err(
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to save component",
          ),
        );
      }

      return reconstructComponent({
        id: result[0].id,
        ownerId: result[0].ownerId,
        name: result[0].name,
        description: result[0].description,
        category: result[0].category,
        tags: result[0].tags as string[],
        content: result[0].content as JsonValue,
        status: result[0].status,
        thumbnailUrl: result[0].thumbnailUrl,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct saved component",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save component",
          error,
        ),
      );
    }
  }

  async delete(id: ComponentId): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor.delete(components).where(eq(components.id, id));
      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to delete component",
          error,
        ),
      );
    }
  }
}
