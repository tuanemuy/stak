import type { Result } from "neverthrow";
import type { Pagination } from "@/lib/pagination";
import type { User } from "../entity";
import type { UserRepositoryError } from "../error";
import type { Email, UserId } from "../valueObject";

export interface UserRepository {
  // User CRUD operations
  save(user: User): Promise<Result<User, UserRepositoryError>>;
  findById(id: UserId): Promise<Result<User | null, UserRepositoryError>>;
  findByEmail(email: Email): Promise<Result<User | null, UserRepositoryError>>;
  update(user: User): Promise<Result<User, UserRepositoryError>>;
  delete(id: UserId): Promise<Result<void, UserRepositoryError>>;

  // User queries
  existsByEmail(email: Email): Promise<Result<boolean, UserRepositoryError>>;
  listByStatus(
    status: string,
    pagination: Pagination,
  ): Promise<Result<{ items: User[]; count: number }, UserRepositoryError>>;
}
