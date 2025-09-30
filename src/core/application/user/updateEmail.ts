import { err, ok, type Result } from "neverthrow";
import type { User } from "@/core/domain/user/entity";
import { updateUserEmail } from "@/core/domain/user/entity";
import type { Email, UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdateEmailInput = {
  userId: UserId;
  newEmail: Email;
};

export type UpdateEmailOutput = User;

export async function updateEmail(
  context: Context,
  input: UpdateEmailInput,
): Promise<
  Result<
    UpdateEmailOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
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

  // Check if email is unique
  const emailUniqueResult = await context.userRepository.isEmailUnique(
    input.newEmail,
    input.userId,
  );
  if (emailUniqueResult.isErr()) {
    return err(emailUniqueResult.error);
  }
  if (!emailUniqueResult.value) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.CONFLICT,
        "Email already exists",
      ),
    );
  }

  // Update email
  const updateResult = updateUserEmail(user, input.newEmail);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedUser, events } = updateResult.value;

  // Save user in transaction
  try {
    const savedUser = await context.db.transaction(async (tx) => {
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

    return ok(savedUser);
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to update email",
        error,
      ),
    );
  }
}
