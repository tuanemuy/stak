import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { User } from "../entity";
import type { Email, UserId } from "../valueObject";

export interface UserRepository {
  findById(id: UserId): Promise<Result<User | null, RepositoryError>>;
  findByEmail(email: Email): Promise<Result<User | null, RepositoryError>>;
  save(user: User): Promise<Result<User, RepositoryError>>;
  delete(id: UserId): Promise<Result<void, RepositoryError>>;
  isEmailUnique(
    email: Email,
    excludeUserId?: UserId,
  ): Promise<Result<boolean, RepositoryError>>;
}
