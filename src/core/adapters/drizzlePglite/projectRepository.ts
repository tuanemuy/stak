import { and, asc, desc, eq, ilike, or, type SQL, sql } from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import { type Project, reconstructProject } from "@/core/domain/project/entity";
import type {
  PaginatedResult,
  Pagination,
  ProjectFilter,
  ProjectRepository,
} from "@/core/domain/project/ports/projectRepository";
import type { ProjectId } from "@/core/domain/project/valueObject";
import type { UserId } from "@/core/domain/user/valueObject";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { Executor } from "./client";
import { projects } from "./schema";

export class DrizzlePgliteProjectRepository implements ProjectRepository {
  constructor(private readonly executor: Executor) {}

  async findById(
    id: ProjectId,
  ): Promise<Result<Project | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(projects)
        .where(eq(projects.id, id))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      return reconstructProject({
        id: result[0].id,
        ownerId: result[0].ownerId,
        name: result[0].name,
        description: result[0].description,
        status: result[0].status,
        title: result[0].title,
        thumbnail: result[0].thumbnail,
        favicon: result[0].favicon,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct project",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find project by id",
          error,
        ),
      );
    }
  }

  async findByOwnerId(
    ownerId: UserId,
    filter?: ProjectFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Project>, RepositoryError>> {
    try {
      const page = pagination?.page ?? 1;
      const limit = pagination?.limit ?? 20;
      const offset = (page - 1) * limit;

      // Build WHERE conditions
      const conditions = [eq(projects.ownerId, ownerId)];

      if (filter?.query) {
        const queryCondition = or(
          ilike(projects.name, `%${filter.query}%`),
          ilike(projects.description, `%${filter.query}%`),
        );
        if (queryCondition) {
          conditions.push(queryCondition);
        }
      }

      if (filter?.status) {
        conditions.push(eq(projects.status, filter.status));
      }

      // Build ORDER BY
      type OrderByType = SQL<unknown>;
      let orderBy: OrderByType;
      const sortBy = filter?.sortBy ?? "updatedAt";
      const sortOrder = filter?.sortOrder ?? "desc";

      switch (sortBy) {
        case "name":
          orderBy =
            sortOrder === "asc" ? asc(projects.name) : desc(projects.name);
          break;
        case "createdAt":
          orderBy =
            sortOrder === "asc"
              ? asc(projects.createdAt)
              : desc(projects.createdAt);
          break;
        case "updatedAt":
          orderBy =
            sortOrder === "asc"
              ? asc(projects.updatedAt)
              : desc(projects.updatedAt);
          break;
      }

      // Execute query
      const [items, countResult] = await Promise.all([
        this.executor
          .select()
          .from(projects)
          .where(and(...conditions))
          .orderBy(orderBy)
          .limit(limit)
          .offset(offset),
        this.executor
          .select({ count: sql<number>`count(*)::int` })
          .from(projects)
          .where(and(...conditions)),
      ]);

      const reconstructedItems: Project[] = [];
      for (const item of items) {
        const reconstructed = reconstructProject({
          id: item.id,
          ownerId: item.ownerId,
          name: item.name,
          description: item.description,
          status: item.status,
          title: item.title,
          thumbnail: item.thumbnail,
          favicon: item.favicon,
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
          "Failed to find projects by owner",
          error,
        ),
      );
    }
  }

  async save(project: Project): Promise<Result<Project, RepositoryError>> {
    try {
      const result = await this.executor
        .insert(projects)
        .values({
          id: project.id,
          ownerId: project.ownerId,
          name: project.name,
          description: project.description,
          status: project.status,
          title: project.title,
          thumbnail: project.thumbnail,
          favicon: project.favicon,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        })
        .onConflictDoUpdate({
          target: projects.id,
          set: {
            ownerId: project.ownerId,
            name: project.name,
            description: project.description,
            status: project.status,
            title: project.title,
            thumbnail: project.thumbnail,
            favicon: project.favicon,
            updatedAt: project.updatedAt,
          },
        })
        .returning();

      if (!result[0]) {
        return err(
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to save project",
          ),
        );
      }

      return reconstructProject({
        id: result[0].id,
        ownerId: result[0].ownerId,
        name: result[0].name,
        description: result[0].description,
        status: result[0].status,
        title: result[0].title,
        thumbnail: result[0].thumbnail,
        favicon: result[0].favicon,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct saved project",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save project",
          error,
        ),
      );
    }
  }

  async delete(id: ProjectId): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor.delete(projects).where(eq(projects.id, id));
      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to delete project",
          error,
        ),
      );
    }
  }
}
