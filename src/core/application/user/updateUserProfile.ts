import { err, ok, type Result } from "neverthrow";
import type { User } from "@/core/domain/user/entity";
import { updateUserProfile as updateProfile } from "@/core/domain/user/entity";
import type { UserId, UserName } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type UpdateUserProfileInput = {
  userId: UserId;
  name: UserName;
};

export type UpdateUserProfileOutput = User;

export async function updateUserProfile(
  context: Context,
  input: UpdateUserProfileInput,
): Promise<
  Result<
    UpdateUserProfileOutput,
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

  // Update profile
  const updateResult = updateProfile(user, input.name);
  if (updateResult.isErr()) {
    return err(updateResult.error);
  }

  const { data: updatedUser } = updateResult.value;

  // Save user
  const saveResult = await context.userRepository.save(updatedUser);
  if (saveResult.isErr()) {
    return err(saveResult.error);
  }

  return ok(saveResult.value);
}
