import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type { Email, PasswordResetToken } from "../valueObject";

export interface EmailService {
  sendPasswordResetEmail(
    to: Email,
    token: PasswordResetToken,
  ): Promise<Result<void, ExternalServiceError>>;
}
