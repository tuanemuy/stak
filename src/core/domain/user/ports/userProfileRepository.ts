import type { Result } from "neverthrow";
import type { UserProfile } from "../entity";
import type { UserRepositoryError } from "../error";
import type { UserId } from "../valueObject";

export interface UserProfileRepository {
  // UserProfile CRUD operations
  save(profile: UserProfile): Promise<Result<UserProfile, UserRepositoryError>>;
  findByUserId(
    userId: UserId,
  ): Promise<Result<UserProfile | null, UserRepositoryError>>;
  update(
    profile: UserProfile,
  ): Promise<Result<UserProfile, UserRepositoryError>>;
  delete(userId: UserId): Promise<Result<void, UserRepositoryError>>;
}