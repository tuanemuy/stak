import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type {
  Email,
  ResetToken,
  Username,
  VerificationToken,
} from "../valueObject";

export interface EmailService {
  sendVerificationEmail(
    email: Email,
    token: VerificationToken,
  ): Promise<Result<void, ExternalServiceError>>;
  sendPasswordResetEmail(
    email: Email,
    token: ResetToken,
  ): Promise<Result<void, ExternalServiceError>>;
  sendWelcomeEmail(
    email: Email,
    username: Username,
  ): Promise<Result<void, ExternalServiceError>>;
  sendPasswordChangedNotification(
    email: Email,
  ): Promise<Result<void, ExternalServiceError>>;
  sendTwoFactorCode(
    email: Email,
    code: string,
  ): Promise<Result<void, ExternalServiceError>>;
}
