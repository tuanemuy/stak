import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type { Password, PasswordHash } from "../valueObject";

export interface PasswordHashService {
  hash(password: Password): Promise<Result<PasswordHash, ExternalServiceError>>;
  verify(
    password: Password,
    hash: PasswordHash,
  ): Promise<Result<boolean, ExternalServiceError>>;
}
