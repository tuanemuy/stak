import { eq, lte } from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import { v7 as uuidv7 } from "uuid";
import type {
  PasswordResetRecord,
  PasswordResetTokenRepository,
} from "@/core/domain/user/ports/passwordResetTokenRepository";
import {
  type PasswordResetToken,
  passwordResetTokenSchema,
  type UserId,
  userIdSchema,
} from "@/core/domain/user/valueObject";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { Executor } from "./client";
import { passwordResetTokens } from "./schema";

export class DrizzlePglitePasswordResetTokenRepository
  implements PasswordResetTokenRepository
{
  constructor(private readonly executor: Executor) {}

  async save(
    userId: UserId,
    token: PasswordResetToken,
    expiresAt: Date,
  ): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor.insert(passwordResetTokens).values({
        id: uuidv7(),
        userId,
        token,
        expiresAt,
        used: false,
        createdAt: new Date(),
      });

      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save password reset token",
          error,
        ),
      );
    }
  }

  async findByToken(
    token: PasswordResetToken,
  ): Promise<Result<PasswordResetRecord | null, RepositoryError>> {
    try {
      const result = await this.executor
        .select()
        .from(passwordResetTokens)
        .where(eq(passwordResetTokens.token, token))
        .limit(1);

      if (result.length === 0) {
        return ok(null);
      }

      const userIdValidation = userIdSchema.safeParse(result[0].userId);
      if (!userIdValidation.success) {
        return err(
          new RepositoryError(
            RepositoryErrorCode.VALIDATION_FAILED,
            "Invalid userId format in database",
            userIdValidation.error,
          ),
        );
      }

      const tokenValidation = passwordResetTokenSchema.safeParse(
        result[0].token,
      );
      if (!tokenValidation.success) {
        return err(
          new RepositoryError(
            RepositoryErrorCode.VALIDATION_FAILED,
            "Invalid token format in database",
            tokenValidation.error,
          ),
        );
      }

      return ok({
        userId: userIdValidation.data,
        token: tokenValidation.data,
        expiresAt: result[0].expiresAt,
        used: result[0].used,
      });
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to find password reset token",
          error,
        ),
      );
    }
  }

  async invalidate(
    token: PasswordResetToken,
  ): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor
        .update(passwordResetTokens)
        .set({ used: true })
        .where(eq(passwordResetTokens.token, token));

      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to invalidate password reset token",
          error,
        ),
      );
    }
  }

  async cleanupExpired(): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor
        .delete(passwordResetTokens)
        .where(lte(passwordResetTokens.expiresAt, new Date()));

      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to cleanup expired password reset tokens",
          error,
        ),
      );
    }
  }
}
