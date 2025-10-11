import { ok } from "neverthrow";
import type { EmailService } from "@/core/domain/user/ports/emailService";
import type { Email, PasswordResetToken } from "@/core/domain/user/valueObject";

/**
 * Mock implementation of EmailService for testing
 */
export class MockEmailService implements EmailService {
  async sendPasswordResetEmail(_to: Email, _token: PasswordResetToken) {
    // Mock implementation - just return success
    return ok(undefined);
  }
}
