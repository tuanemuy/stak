import { err, ok, type Result } from "neverthrow";
import type {
  RefreshToken,
  SessionToken,
} from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type RefreshSessionInput = {
  refreshToken: RefreshToken;
};

export type RefreshSessionOutput = {
  sessionToken: SessionToken;
  refreshToken: RefreshToken;
};

export async function refreshSession(
  context: Context,
  input: RefreshSessionInput,
): Promise<Result<RefreshSessionOutput, ApplicationError | RepositoryError>> {
  // Verify refresh token
  const tokenVerifyResult = context.tokenService.verifyRefreshToken(
    input.refreshToken,
  );
  if (tokenVerifyResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "Invalid refresh token",
        tokenVerifyResult.error,
      ),
    );
  }

  const payload = tokenVerifyResult.value;

  // Check if user exists and is active
  const userResult = await context.userRepository.findById(payload.userId);
  if (userResult.isErr()) {
    return err(userResult.error);
  }

  const user = userResult.value;
  if (!user) {
    return err(
      new ApplicationError(ApplicationErrorCode.NOT_FOUND, "User not found"),
    );
  }

  if (user.status !== "active") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.PERMISSION_DENIED,
        "User account is not active",
      ),
    );
  }

  // Generate new tokens
  const sessionTokenResult = context.tokenService.generateSessionToken(user.id);
  if (sessionTokenResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to generate session token",
        sessionTokenResult.error,
      ),
    );
  }

  const refreshTokenResult = context.tokenService.generateRefreshToken(user.id);
  if (refreshTokenResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to generate refresh token",
        refreshTokenResult.error,
      ),
    );
  }

  return ok({
    sessionToken: sessionTokenResult.value,
    refreshToken: refreshTokenResult.value,
  });
}
