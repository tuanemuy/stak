import type { Result } from "neverthrow";
import type { ExternalServiceError } from "../error";
import type { Email } from "../valueObject";

export interface EmailTemplate {
  subject: string;
  htmlContent: string;
  textContent?: string;
}

export interface EmailSendResult {
  messageId: string;
  status: "sent" | "queued" | "failed";
}

export interface EmailService {
  /**
   * Send email verification message
   */
  sendEmailVerification(
    to: Email,
    verificationToken: string,
    userName: string,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;

  /**
   * Send password reset email
   */
  sendPasswordReset(
    to: Email,
    resetToken: string,
    userName: string,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;

  /**
   * Send password change notification
   */
  sendPasswordChangeNotification(
    to: Email,
    userName: string,
    timestamp: Date,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;

  /**
   * Send login notification for suspicious activity
   */
  sendLoginNotification(
    to: Email,
    userName: string,
    ipAddress: string,
    userAgent: string,
    timestamp: Date,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;

  /**
   * Send account deletion confirmation
   */
  sendAccountDeletionConfirmation(
    to: Email,
    userName: string,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;

  /**
   * Send two-factor authentication setup notification
   */
  sendTwoFactorSetupNotification(
    to: Email,
    userName: string,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;

  /**
   * Send welcome email for new users
   */
  sendWelcomeEmail(
    to: Email,
    userName: string,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;

  /**
   * Send generic email using a template
   */
  sendEmail(
    to: Email,
    template: EmailTemplate,
    variables?: Record<string, string>,
  ): Promise<Result<EmailSendResult, ExternalServiceError>>;
}
