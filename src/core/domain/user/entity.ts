import { ok, type Result } from "neverthrow";
import * as z from "zod";
import type { AggregateOperationResult } from "@/core/types";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import {
  createUserDeletedEvent,
  createUserEmailUpdatedEvent,
  createUserPasswordUpdatedEvent,
  createUserRegisteredEvent,
} from "./events";
import {
  type AvatarUrl,
  avatarUrlSchema,
  type Email,
  emailSchema,
  generateUserId,
  type PasswordHash,
  passwordHashSchema,
  type UserId,
  type UserName,
  type UserStatus,
  userIdSchema,
  userNameSchema,
  userStatusSchema,
} from "./valueObject";

export type User = Readonly<{
  id: UserId;
  email: Email;
  passwordHash: PasswordHash;
  name: UserName;
  avatarUrl: AvatarUrl | null;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}>;

const userSchema = z.object({
  id: userIdSchema,
  email: emailSchema,
  passwordHash: passwordHashSchema,
  name: userNameSchema,
  avatarUrl: avatarUrlSchema.nullable(),
  status: userStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructUser(data: {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  avatarUrl: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): Result<User, ValidationError> {
  return validate(userSchema, data);
}

export type CreateUserParams = {
  email: Email;
  passwordHash: PasswordHash;
  name: UserName;
};

export function createUser(
  params: CreateUserParams,
): Result<AggregateOperationResult<User>, ValidationError> {
  return validate(
    z.object({
      email: emailSchema,
      passwordHash: passwordHashSchema,
      name: userNameSchema,
    }),
    params,
  ).map((validated) => {
    const now = new Date();
    const user: User = {
      id: generateUserId(),
      email: validated.email,
      passwordHash: validated.passwordHash,
      name: validated.name,
      avatarUrl: null,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };

    return {
      data: user,
      events: [
        createUserRegisteredEvent(
          user.id,
          user.email,
          user.name,
          user.createdAt,
        ),
      ],
    };
  });
}

export function updateUserProfile(
  user: User,
  name: UserName,
): Result<AggregateOperationResult<User>, ValidationError> {
  return validate(userNameSchema, name).map((validated) => ({
    data: {
      ...user,
      name: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updateUserAvatar(
  user: User,
  avatarUrl: AvatarUrl,
): Result<AggregateOperationResult<User>, ValidationError> {
  return validate(avatarUrlSchema, avatarUrl).map((validated) => ({
    data: {
      ...user,
      avatarUrl: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updateUserEmail(
  user: User,
  newEmail: Email,
): Result<AggregateOperationResult<User>, ValidationError> {
  return validate(emailSchema, newEmail).map((validated) => {
    const updatedAt = new Date();
    return {
      data: {
        ...user,
        email: validated,
        updatedAt,
      },
      events: [
        createUserEmailUpdatedEvent(user.id, user.email, validated, updatedAt),
      ],
    };
  });
}

export function updateUserPassword(
  user: User,
  newPasswordHash: PasswordHash,
): Result<AggregateOperationResult<User>, ValidationError> {
  return validate(passwordHashSchema, newPasswordHash).map((validated) => {
    const updatedAt = new Date();
    return {
      data: {
        ...user,
        passwordHash: validated,
        updatedAt,
      },
      events: [createUserPasswordUpdatedEvent(user.id, updatedAt)],
    };
  });
}

export function deleteUser(
  user: User,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedAt = new Date();
  return ok({
    data: {
      ...user,
      status: "deleted",
      updatedAt,
    },
    events: [createUserDeletedEvent(user.id, user.email, updatedAt)],
  });
}
