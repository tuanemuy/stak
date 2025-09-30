import { err, ok, type Result } from "neverthrow";
import type { User } from "@/core/domain/user/entity";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type GetUserProfileInput = {
  userId: UserId;
};

export type GetUserProfileOutput = User;

export async function getUserProfile(
  context: Context,
  input: GetUserProfileInput,
): Promise<Result<GetUserProfileOutput, ApplicationError | RepositoryError>> {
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

  // Check if user is deleted
  if (user.status === "deleted") {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "User not found"),
    );
  }

  return ok(user);
}
