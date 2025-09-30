import { randomBytes } from "node:crypto";
import { err, ok, type Result } from "neverthrow";
import type { Email } from "@/core/domain/user/valueObject";
import { passwordResetTokenSchema } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import type { Context } from "../context";

// Password reset token expiry time in milliseconds (1 hour)
const PASSWORD_RESET_TOKEN_EXPIRY_MS = 60 * 60 * 1000;

export type RequestPasswordResetInput = {
  email: Email;
};

export type RequestPasswordResetOutput = {
  success: boolean;
};

export async function requestPasswordReset(
  context: Context,
  input: RequestPasswordResetInput,
): Promise<
  Result<
    RequestPasswordResetOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  // Find user by email
  const userResult = await context.userRepository.findByEmail(input.email);
  if (userResult.isErr()) {
    return err(userResult.error);
  }

  // Return success even if user not found (security best practice)
  const user = userResult.value;
  if (!user || user.status !== "active") {
    return ok({ success: true });
  }

  // Generate and validate password reset token
  const tokenString = randomBytes(32).toString("hex");
  const tokenResult = validate(passwordResetTokenSchema, tokenString);
  if (tokenResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to generate valid password reset token",
        tokenResult.error,
      ),
    );
  }
  const token = tokenResult.value;
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_EXPIRY_MS);

  // Save token
  const saveTokenResult = await context.passwordResetTokenRepository.save(
    user.id,
    token,
    expiresAt,
  );
  if (saveTokenResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to save password reset token",
        saveTokenResult.error,
      ),
    );
  }

  // Send email
  const sendEmailResult = await context.emailService.sendPasswordResetEmail(
    input.email,
    token,
  );
  if (sendEmailResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to send password reset email",
        sendEmailResult.error,
      ),
    );
  }

  return ok({ success: true });
}
