import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { User } from "../entity";
import type { Email, UserId, Username } from "../valueObject";

export interface UserRepository {
  findById(id: UserId): Promise<Result<User | null, RepositoryError>>;
  findByEmail(email: Email): Promise<Result<User | null, RepositoryError>>;
  findByUsername(
    username: Username,
  ): Promise<Result<User | null, RepositoryError>>;
  save(user: User): Promise<Result<User, RepositoryError>>;
  update(user: User): Promise<Result<User, RepositoryError>>;
  delete(id: UserId): Promise<Result<void, RepositoryError>>;
  exists(id: UserId): Promise<Result<boolean, RepositoryError>>;
  existsByEmail(email: Email): Promise<Result<boolean, RepositoryError>>;
  existsByUsername(
    username: Username,
  ): Promise<Result<boolean, RepositoryError>>;
}
