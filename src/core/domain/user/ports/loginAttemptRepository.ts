import type { Result } from "neverthrow";
import type { Pagination } from "@/lib/pagination";
import type { LoginAttempt } from "../entity";
import type { UserRepositoryError } from "../error";
import type { Email, UserId } from "../valueObject";

export interface LoginAttemptRepository {
  // LoginAttempt operations
  save(
    attempt: LoginAttempt,
  ): Promise<Result<LoginAttempt, UserRepositoryError>>;
  findByUserId(
    userId: UserId,
    pagination: Pagination,
  ): Promise<
    Result<{ items: LoginAttempt[]; count: number }, UserRepositoryError>
  >;
  findByEmail(
    email: Email,
    pagination: Pagination,
  ): Promise<
    Result<{ items: LoginAttempt[]; count: number }, UserRepositoryError>
  >;

  // Security queries
  countFailedAttemptsInTimeWindow(
    email: Email,
    timeWindow: Date,
  ): Promise<Result<number, UserRepositoryError>>;
  findRecentFailedAttempts(
    email: Email,
    limit: number,
  ): Promise<Result<LoginAttempt[], UserRepositoryError>>;
}