import { and, eq, ne } from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import { reconstructUser, type User } from "@/core/domain/user/entity";
import type { UserRepository } from "@/core/domain/user/ports/userRepository";
import type { Email, UserId } from "@/core/domain/user/valueObject";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { Executor } from "./client";
import { users } from "./schema";

export class DrizzlePgliteUserRepository implements UserRepository {
  constructor(private readonly executor: Executor) {}

  async findById(id: UserId): Promise<Result<User | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(users)
        .where(eq(users.id, id))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      return reconstructUser({
        id: result[0].id,
        email: result[0].email,
        passwordHash: result[0].passwordHash,
        name: result[0].name,
        avatarUrl: result[0].avatarUrl,
        status: result[0].status,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct user",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find user by id",
          error,
        ),
      );
    }
  }

  async findByEmail(
    email: Email,
  ): Promise<Result<User | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      return reconstructUser({
        id: result[0].id,
        email: result[0].email,
        passwordHash: result[0].passwordHash,
        name: result[0].name,
        avatarUrl: result[0].avatarUrl,
        status: result[0].status,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct user",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find user by email",
          error,
        ),
      );
    }
  }

  async save(user: User): Promise<Result<User, RepositoryError>> {
    try {
      const result = await this.executor
        .insert(users)
        .values({
          id: user.id,
          email: user.email,
          passwordHash: user.passwordHash,
          name: user.name,
          avatarUrl: user.avatarUrl,
          status: user.status,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        })
        .onConflictDoUpdate({
          target: users.id,
          set: {
            email: user.email,
            passwordHash: user.passwordHash,
            name: user.name,
            avatarUrl: user.avatarUrl,
            status: user.status,
            updatedAt: user.updatedAt,
          },
        })
        .returning();

      if (!result[0]) {
        return err(
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to save user",
          ),
        );
      }

      return reconstructUser({
        id: result[0].id,
        email: result[0].email,
        passwordHash: result[0].passwordHash,
        name: result[0].name,
        avatarUrl: result[0].avatarUrl,
        status: result[0].status,
        createdAt: result[0].createdAt,
        updatedAt: result[0].updatedAt,
      }).mapErr(
        (error) =>
          new RepositoryError(
            RepositoryErrorCode.OPERATION_FAILED,
            "Failed to reconstruct saved user",
            error,
          ),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save user",
          error,
        ),
      );
    }
  }

  async delete(id: UserId): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor.delete(users).where(eq(users.id, id));
      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to delete user",
          error,
        ),
      );
    }
  }

  async isEmailUnique(
    email: Email,
    excludeUserId?: UserId,
  ): Promise<Result<boolean, RepositoryError>> {
    try {
      const result = await this.executor
        .select({ id: users.id })
        .from(users)
        .where(
          excludeUserId
            ? and(eq(users.email, email), ne(users.id, excludeUserId))
            : eq(users.email, email),
        )
        .limit(1);

      return ok(result.length === 0);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to check email uniqueness",
          error,
        ),
      );
    }
  }
}
