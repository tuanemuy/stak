import { err, ok, type Result } from "neverthrow";
import type { Transporter } from "nodemailer";
import nodemailer from "nodemailer";
import type { EmailService } from "@/core/domain/user/ports/emailService";
import type { Email, PasswordResetToken } from "@/core/domain/user/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";

export type NodemailerConfig = {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
  resetPasswordUrl: string;
};

export class NodemailerEmailService implements EmailService {
  private transporter: Transporter;
  private from: string;
  private resetPasswordUrl: string;

  constructor(config: NodemailerConfig) {
    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.auth,
    });
    this.from = config.from;
    this.resetPasswordUrl = config.resetPasswordUrl;
  }

  async sendPasswordResetEmail(
    to: Email,
    token: PasswordResetToken,
  ): Promise<Result<void, ExternalServiceError>> {
    try {
      const resetUrl = `${this.resetPasswordUrl}?token=${token}`;

      await this.transporter.sendMail({
        from: this.from,
        to,
        subject: "Password Reset Request",
        html: `
          <p>You requested to reset your password.</p>
          <p>Click the link below to reset your password:</p>
          <p><a href="${resetUrl}">${resetUrl}</a></p>
          <p>This link will expire in 1 hour.</p>
          <p>If you did not request a password reset, please ignore this email.</p>
        `,
        text: `
You requested to reset your password.

Click the link below to reset your password:
${resetUrl}

This link will expire in 1 hour.

If you did not request a password reset, please ignore this email.
        `,
      });

      return ok(undefined);
    } catch (error) {
      return err(
        new ExternalServiceError(
          "nodemailer",
          "Failed to send password reset email",
          error,
        ),
      );
    }
  }
}
