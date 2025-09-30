import { err, ok, type Result } from "neverthrow";
import { deleteUser } from "@/core/domain/user/entity";
import type { Password, UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type DeleteAccountInput = {
  userId: UserId;
  password: Password;
};

export type DeleteAccountOutput = {
  success: boolean;
};

export async function deleteAccount(
  context: Context,
  input: DeleteAccountInput,
): Promise<
  Result<
    DeleteAccountOutput,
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

  // Check if user is already deleted
  if (user.status === "deleted") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_STATE,
        "Account is already deleted",
      ),
    );
  }

  // Verify password
  const passwordVerifyResult = await context.passwordHashService.verify(
    input.password,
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
        "Password is incorrect",
      ),
    );
  }

  // Delete user (soft delete)
  const deleteResult = deleteUser(user);
  if (deleteResult.isErr()) {
    return err(deleteResult.error);
  }

  const { data: deletedUser, events } = deleteResult.value;

  // Save user in transaction
  try {
    await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.userRepository.save(deletedUser);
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
        "Failed to delete account",
        error,
      ),
    );
  }
}
