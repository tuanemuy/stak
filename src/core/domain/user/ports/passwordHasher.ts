import type { Result } from "neverthrow";
import type { AuthenticationError } from "../error";
import type { HashedPassword } from "../valueObject";

export interface PasswordHasher {
  /**
   * Hash a plain text password securely
   */
  hash(
    plainPassword: string,
  ): Promise<Result<HashedPassword, AuthenticationError>>;

  /**
   * Verify a plain text password against a hashed password
   */
  verify(
    plainPassword: string,
    hashedPassword: HashedPassword,
  ): Promise<Result<boolean, AuthenticationError>>;

  /**
   * Check if a hashed password needs to be rehashed
   * (e.g., when algorithm parameters have changed)
   */
  needsRehash(
    hashedPassword: HashedPassword,
  ): Result<boolean, AuthenticationError>;
}
