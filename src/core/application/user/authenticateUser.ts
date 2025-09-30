import { err, ok, type Result } from "neverthrow";
import type {
  Email,
  Password,
  RefreshToken,
  SessionToken,
} from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { Context } from "../context";

export type AuthenticateUserInput = {
  email: Email;
  password: Password;
};

export type AuthenticateUserOutput = {
  userId: string;
  sessionToken: SessionToken;
  refreshToken: RefreshToken;
};

export async function authenticateUser(
  context: Context,
  input: AuthenticateUserInput,
): Promise<Result<AuthenticateUserOutput, ApplicationError | RepositoryError>> {
  // Find user by email
  const userResult = await context.userRepository.findByEmail(input.email);
  if (userResult.isErr()) {
    return err(userResult.error);
  }

  const user = userResult.value;
  if (!user) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.NOT_FOUND,
        "Invalid email or password",
      ),
    );
  }

  // Check if user is active (use same error message for security)
  if (user.status !== "active") {
    return err(
      new ApplicationError(
        ApplicationErrorCode.NOT_FOUND,
        "Invalid email or password",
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
        ApplicationErrorCode.NOT_FOUND,
        "Invalid email or password",
      ),
    );
  }

  // Generate tokens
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
    userId: user.id,
    sessionToken: sessionTokenResult.value,
    refreshToken: refreshTokenResult.value,
  });
}
