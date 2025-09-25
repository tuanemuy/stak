import type { Result } from "neverthrow";
import type { PasswordResetToken } from "../entity";
import type { UserRepositoryError } from "../error";
import type { UserId } from "../valueObject";

export interface PasswordResetTokenRepository {
  // PasswordResetToken operations
  save(
    token: PasswordResetToken,
  ): Promise<Result<PasswordResetToken, UserRepositoryError>>;
  findByToken(
    token: string,
  ): Promise<Result<PasswordResetToken | null, UserRepositoryError>>;
  findActiveByUserId(
    userId: UserId,
  ): Promise<Result<PasswordResetToken | null, UserRepositoryError>>;
  update(
    token: PasswordResetToken,
  ): Promise<Result<PasswordResetToken, UserRepositoryError>>;

  // Token management
  invalidateAllByUserId(
    userId: UserId,
  ): Promise<Result<void, UserRepositoryError>>;
  cleanupExpiredTokens(): Promise<Result<number, UserRepositoryError>>;
}