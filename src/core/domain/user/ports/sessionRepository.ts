import type { Result } from "neverthrow";
import type { Pagination } from "@/lib/pagination";
import type { Session } from "../entity";
import type { UserRepositoryError } from "../error";
import type {
  SessionId,
  SessionStatus,
  SessionToken,
  UserId,
} from "../valueObject";

export interface SessionRepository {
  // Session CRUD operations
  save(session: Session): Promise<Result<Session, UserRepositoryError>>;
  findById(id: SessionId): Promise<Result<Session | null, UserRepositoryError>>;
  findByToken(
    token: SessionToken,
  ): Promise<Result<Session | null, UserRepositoryError>>;
  update(session: Session): Promise<Result<Session, UserRepositoryError>>;
  delete(id: SessionId): Promise<Result<void, UserRepositoryError>>;

  // Session queries
  findActiveByUserId(
    userId: UserId,
  ): Promise<Result<Session[], UserRepositoryError>>;
  findByUserId(
    userId: UserId,
    pagination: Pagination,
  ): Promise<Result<{ items: Session[]; count: number }, UserRepositoryError>>;

  // Session management
  findActiveSession(
    userId: UserId,
    token: SessionToken,
  ): Promise<Result<Session | null, UserRepositoryError>>;

  expireSession(
    sessionId: SessionId,
  ): Promise<Result<void, UserRepositoryError>>;
  revokeSession(
    sessionId: SessionId,
  ): Promise<Result<void, UserRepositoryError>>;
  revokeAllUserSessions(
    userId: UserId,
  ): Promise<Result<void, UserRepositoryError>>;

  // Session cleanup
  cleanupExpiredSessions(): Promise<Result<number, UserRepositoryError>>;
  countActiveSessionsByUserId(
    userId: UserId,
  ): Promise<Result<number, UserRepositoryError>>;

  // Session analytics
  findSessionsByStatus(
    status: SessionStatus,
    pagination: Pagination,
  ): Promise<Result<{ items: Session[]; count: number }, UserRepositoryError>>;

  findSessionsByTimeRange(
    startDate: Date,
    endDate: Date,
    pagination: Pagination,
  ): Promise<Result<{ items: Session[]; count: number }, UserRepositoryError>>;
}
