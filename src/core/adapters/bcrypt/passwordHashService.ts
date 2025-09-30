import bcrypt from "bcryptjs";
import { err, ok, type Result } from "neverthrow";
import type { PasswordHashService } from "@/core/domain/user/ports/passwordHashService";
import type { Password, PasswordHash } from "@/core/domain/user/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";

const SALT_ROUNDS = 10;

export class BcryptPasswordHashService implements PasswordHashService {
  async hash(
    password: Password,
  ): Promise<Result<PasswordHash, ExternalServiceError>> {
    try {
      const hash = await bcrypt.hash(password, SALT_ROUNDS);
      return ok(hash as PasswordHash);
    } catch (error) {
      return err(
        new ExternalServiceError("bcrypt", "Failed to hash password", error),
      );
    }
  }

  async verify(
    password: Password,
    hash: PasswordHash,
  ): Promise<Result<boolean, ExternalServiceError>> {
    try {
      const isValid = await bcrypt.compare(password, hash);
      return ok(isValid);
    } catch (error) {
      return err(
        new ExternalServiceError("bcrypt", "Failed to verify password", error),
      );
    }
  }
}
