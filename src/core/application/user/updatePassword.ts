import { err, ok, type Result } from "neverthrow";
import { updateUserPassword } from "@/core/domain/user/entity";
import type { Password, UserId } from "@/core/domain/user/valueObject";
import { passwordSchema } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdatePasswordInput = {
  userId: UserId;
  currentPassword: Password;
  newPassword: Password;
};

export type UpdatePasswordOutput = {
  success: boolean;
};

export async function updatePassword(
  context: Context,
  input: UpdatePasswordInput,
): Promise<
  Result<
    UpdatePasswordOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  // Validate new password strength
  const passwordValidation = passwordSchema.safeParse(input.newPassword);
  if (!passwordValidation.success) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_INPUT,
        "Password does not meet security requirements",
      ),
    );
  }

  // Find user
  const userResult = await context.userRepository.findById(input.userId);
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
        "User account is not active",
      ),
    );
  }

  // Verify current password
  const passwordVerifyResult = await context.passwordHashService.verify(
    input.currentPassword,
    user.passwordHash,
  );
  if (passwordVerifyResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to verify password",
        passwordVerifyResult.error,
      ),
    );
  }

  if (!passwordVerifyResult.value) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "Current password is incorrect",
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

  // Save user in transaction
  try {
    await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.userRepository.save(updatedUser);
      if (saveResult.isErr()) {
        throw saveResult.error;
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
        "Failed to update password",
        error,
      ),
    );
  }
}
