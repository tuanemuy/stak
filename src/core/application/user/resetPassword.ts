import { err, ok, type Result } from "neverthrow";
import { updateUserPassword } from "@/core/domain/user/entity";
import type {
  Password,
  PasswordResetToken,
} from "@/core/domain/user/valueObject";
import { passwordSchema } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type ResetPasswordInput = {
  token: PasswordResetToken;
  newPassword: Password;
};

export type ResetPasswordOutput = {
  success: boolean;
};

export async function resetPassword(
  context: Context,
  input: ResetPasswordInput,
): Promise<
  Result<
    ResetPasswordOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  // Validate password strength
  const passwordValidation = passwordSchema.safeParse(input.newPassword);
  if (!passwordValidation.success) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_INPUT,
        "Password does not meet security requirements",
      ),
    );
  }

  // Find token
  const tokenResult = await context.passwordResetTokenRepository.findByToken(
    input.token,
  );
  if (tokenResult.isErr()) {
    return err(tokenResult.error);
  }

  const tokenRecord = tokenResult.value;
  if (!tokenRecord) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.NOT_FOUND,
        "Invalid or expired reset token",
      ),
    );
  }

  // Check if token is expired
  if (tokenRecord.expiresAt < new Date()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "Reset token has expired",
      ),
    );
  }

  // Check if token has been used
  if (tokenRecord.used) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "Reset token has already been used",
      ),
    );
  }

  // Find user
  const userResult = await context.userRepository.findById(tokenRecord.userId);
  if (userResult.isErr()) {
    return err(userResult.error);
  }

  const user = userResult.value;
  if (!user) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "User not found"),
    );
  }

  // Check if user is active
  if (user.status !== "active") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "Cannot reset password for inactive user",
      ),
    );
  }

  // Hash new password
  const newPasswordHashResult = await context.passwordHashService.hash(
    input.newPassword,
  );
  if (newPasswordHashResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to hash password",
        newPasswordHashResult.error,
      ),
    );
  }

  // Update password
  const updateResult = updateUserPassword(user, newPasswordHashResult.value);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedUser, events } = updateResult.value;

  // Save user and invalidate token in transaction
  try {
    await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.userRepository.save(updatedUser);
      if (saveResult.isErr()) {
        throw saveResult.error;
      }

      const invalidateResult =
        await txContext.passwordResetTokenRepository.invalidate(input.token);
      if (invalidateResult.isErr()) {
        throw invalidateResult.error;
      }

      // Save events to outbox within the same transaction
      const outboxResult = await txContext.outboxRepository.saveEvents(events);
      if (outboxResult.isErr()) {
        throw outboxResult.error;
      }

      return saveResult.value;
    });

    return ok({ success: true });
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to reset password",
        error,
      ),
    );
  }
}
