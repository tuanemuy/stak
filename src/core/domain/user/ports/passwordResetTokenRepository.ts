import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { PasswordResetToken, UserId } from "../valueObject";

export type PasswordResetRecord = {
  userId: UserId;
  token: PasswordResetToken;
  expiresAt: Date;
  used: boolean;
};

export interface PasswordResetTokenRepository {
  save(
    userId: UserId,
    token: PasswordResetToken,
    expiresAt: Date,
  ): Promise<Result<void, RepositoryError>>;
  findByToken(
    token: PasswordResetToken,
  ): Promise<Result<PasswordResetRecord | null, RepositoryError>>;
  invalidate(token: PasswordResetToken): Promise<Result<void, RepositoryError>>;
  cleanupExpired(): Promise<Result<void, RepositoryError>>;
}
