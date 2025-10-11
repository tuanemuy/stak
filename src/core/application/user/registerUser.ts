import { err, ok, type Result } from "neverthrow";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  Password,
  RefreshToken,
  SessionToken,
  UserName,
} from "@/core/domain/user/valueObject";
import { passwordSchema } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ValidationError } from "@/lib/validation";
import type { Context } from "../context";

export type RegisterUserInput = {
  email: Email;
  password: Password;
  name: UserName;
};

export type RegisterUserOutput = {
  userId: string;
  sessionToken: SessionToken;
  refreshToken: RefreshToken;
};

export async function registerUser(
  context: Context,
  input: RegisterUserInput,
): Promise<
  Result<
    RegisterUserOutput,
    ApplicationError | RepositoryError | ValidationError
  >
> {
  // Validate password strength
  const passwordValidation = passwordSchema.safeParse(input.password);
  if (!passwordValidation.success) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.INVALID_INPUT,
        "Password does not meet security requirements",
      ),
    );
  }

  // Check if email is unique
  const emailUniqueResult = await context.userRepository.isEmailUnique(
    input.email,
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

  // Hash password
  const passwordHashResult = await context.passwordHashService.hash(
    input.password,
  );
  if (passwordHashResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to hash password",
        passwordHashResult.error,
      ),
    );
  }

  // Create user entity
  const userResult = createUser({
    email: input.email,
    passwordHash: passwordHashResult.value,
    name: input.name,
  });

  if (userResult.isErr()) {
    return err(userResult.error);
  }

  const { data: user, events } = userResult.value;

  // Save user in transaction
  try {
    const savedUser = await context.db.transaction(async (tx) => {
      const txContext = context.withTransaction(tx);

      const saveResult = await txContext.userRepository.save(user);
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

    // Generate tokens
    const sessionTokenResult = context.tokenService.generateSessionToken(
      savedUser.id,
    );
    if (sessionTokenResult.isErr()) {
      return err(
        new ApplicationError(
          ApplicationErrorCode.UNEXPECTED,
          "Failed to generate session token",
          sessionTokenResult.error,
        ),
      );
    }

    const refreshTokenResult = context.tokenService.generateRefreshToken(
      savedUser.id,
    );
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
      userId: savedUser.id,
      sessionToken: sessionTokenResult.value,
      refreshToken: refreshTokenResult.value,
    });
  } catch (error) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to register user",
        error,
      ),
    );
  }
}
