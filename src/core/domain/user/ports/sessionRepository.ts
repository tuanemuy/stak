import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { Session } from "../entity";
import type { SessionId, SessionToken, UserId } from "../valueObject";

export interface SessionRepository {
  findById(id: SessionId): Promise<Result<Session | null, RepositoryError>>;
  findByToken(
    token: SessionToken,
  ): Promise<Result<Session | null, RepositoryError>>;
  findByUserId(userId: UserId): Promise<Result<Session[], RepositoryError>>;
  save(session: Session): Promise<Result<Session, RepositoryError>>;
  update(session: Session): Promise<Result<Session, RepositoryError>>;
  delete(id: SessionId): Promise<Result<void, RepositoryError>>;
  deleteByUserId(userId: UserId): Promise<Result<void, RepositoryError>>;
  deleteExpired(): Promise<Result<number, RepositoryError>>;
}
