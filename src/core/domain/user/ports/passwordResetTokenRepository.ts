import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { PasswordResetToken } from "../entity";
import type { ResetToken, TokenId, UserId } from "../valueObject";

export interface PasswordResetTokenRepository {
  findById(
    id: TokenId,
  ): Promise<Result<PasswordResetToken | null, RepositoryError>>;
  findByToken(
    token: ResetToken,
  ): Promise<Result<PasswordResetToken | null, RepositoryError>>;
  findByUserId(
    userId: UserId,
  ): Promise<Result<PasswordResetToken | null, RepositoryError>>;
  save(
    token: PasswordResetToken,
  ): Promise<Result<PasswordResetToken, RepositoryError>>;
  update(
    token: PasswordResetToken,
  ): Promise<Result<PasswordResetToken, RepositoryError>>;
  delete(id: TokenId): Promise<Result<void, RepositoryError>>;
  deleteByUserId(userId: UserId): Promise<Result<void, RepositoryError>>;
  deleteExpired(): Promise<Result<number, RepositoryError>>;
}
