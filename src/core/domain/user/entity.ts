import { ok, type Result } from "neverthrow";
import * as z from "zod";
import type { AggregateOperationResult } from "@/core/types";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import {
  createAccountDeletedEvent,
  createEmailVerifiedEvent,
  createPasswordChangedEvent,
  createPlanUpgradedEvent,
  createTwoFactorEnabledEvent,
  createUserLoggedInEvent,
  createUserRegisteredEvent,
} from "./events";
import {
  DEFAULT_PLAN_LIMITS,
  type Email,
  emailSchema,
  generateResetToken,
  generateSessionId,
  generateSessionToken,
  generateTokenId,
  generateUserId,
  generateVerificationToken,
  type HashedPassword,
  hashedPasswordSchema,
  type IpAddress,
  ipAddressSchema,
  PlanType,
  type ResetToken,
  resetTokenSchema,
  type SessionId,
  type SessionToken,
  sessionIdSchema,
  sessionTokenSchema,
  type TokenId,
  tokenIdSchema,
  type UserId,
  type Username,
  type UserPlan,
  type UserProfile,
  UserStatus,
  userIdSchema,
  usernameSchema,
  userPlanSchema,
  userProfileSchema,
  userStatusSchema,
  type VerificationToken,
  verificationTokenSchema,
} from "./valueObject";

export type User = Readonly<{
  id: UserId;
  email: Email;
  username: Username;
  password: HashedPassword;
  profile: UserProfile;
  plan: UserPlan;
  status: UserStatus;
  twoFactorSecret?: string;
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}>;

export const userSchema = z.object({
  id: userIdSchema,
  email: emailSchema,
  username: usernameSchema,
  password: hashedPasswordSchema,
  profile: userProfileSchema,
  plan: userPlanSchema,
  status: userStatusSchema,
  twoFactorSecret: z.string().optional(),
  twoFactorEnabled: z.boolean(),
  emailVerified: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  lastLoginAt: z.date().optional(),
});

export function reconstructUser(data: unknown): Result<User, ValidationError> {
  return validate(userSchema, data);
}

export type CreateUserParams = {
  email: Email;
  username: Username;
  password: HashedPassword;
  profile?: Partial<UserProfile>;
};

export function createUser(
  params: CreateUserParams,
): Result<AggregateOperationResult<User>, ValidationError> {
  const now = new Date();
  const defaultProfile: UserProfile = {
    displayName: params.username,
    ...params.profile,
  };

  const user: User = {
    id: generateUserId(),
    email: params.email,
    username: params.username,
    password: params.password,
    profile: defaultProfile,
    plan: {
      type: PlanType.FREE,
      startedAt: now,
      limits: DEFAULT_PLAN_LIMITS[PlanType.FREE],
    },
    status: UserStatus.ACTIVE,
    twoFactorEnabled: false,
    emailVerified: false,
    createdAt: now,
    updatedAt: now,
  };

  return validate(userSchema, user).map((validatedUser) => ({
    data: validatedUser,
    events: [
      createUserRegisteredEvent(
        validatedUser.id,
        validatedUser.email,
        validatedUser.username,
      ),
    ],
  }));
}

export function updateUserProfile(
  user: User,
  profile: Partial<UserProfile>,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    profile: {
      ...user.profile,
      ...profile,
    },
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [],
  }));
}

export function updateUserEmail(
  user: User,
  email: Email,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    email,
    emailVerified: false,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [],
  }));
}

export function verifyUserEmail(
  user: User,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    emailVerified: true,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [createEmailVerifiedEvent(validatedUser.id, validatedUser.email)],
  }));
}

export function changeUserPassword(
  user: User,
  newPassword: HashedPassword,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    password: newPassword,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [createPasswordChangedEvent(validatedUser.id)],
  }));
}

export function enableTwoFactor(
  user: User,
  secret: string,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    twoFactorSecret: secret,
    twoFactorEnabled: true,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [createTwoFactorEnabledEvent(validatedUser.id)],
  }));
}

export function disableTwoFactor(
  user: User,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    twoFactorSecret: undefined,
    twoFactorEnabled: false,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [],
  }));
}

export function updateUserPlan(
  user: User,
  planType: PlanType,
): Result<AggregateOperationResult<User>, ValidationError> {
  const fromPlan = user.plan.type;
  const now = new Date();

  const updatedUser: User = {
    ...user,
    plan: {
      type: planType,
      startedAt: now,
      limits: DEFAULT_PLAN_LIMITS[planType],
    },
    updatedAt: now,
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [createPlanUpgradedEvent(validatedUser.id, fromPlan, planType)],
  }));
}

export function markUserAsDeleted(
  user: User,
  reason?: string,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    status: UserStatus.DELETED,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [createAccountDeletedEvent(validatedUser.id, reason)],
  }));
}

export function updateLastLogin(
  user: User,
): Result<AggregateOperationResult<User>, ValidationError> {
  const updatedUser: User = {
    ...user,
    lastLoginAt: new Date(),
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser).map((validatedUser) => ({
    data: validatedUser,
    events: [],
  }));
}

export type Session = Readonly<{
  id: SessionId;
  userId: UserId;
  token: SessionToken;
  ipAddress: IpAddress;
  userAgent: string;
  expiresAt: Date;
  createdAt: Date;
  lastActivityAt: Date;
}>;

export const sessionSchema = z.object({
  id: sessionIdSchema,
  userId: userIdSchema,
  token: sessionTokenSchema,
  ipAddress: ipAddressSchema,
  userAgent: z.string(),
  expiresAt: z.date(),
  createdAt: z.date(),
  lastActivityAt: z.date(),
});

export function reconstructSession(
  data: unknown,
): Result<Session, ValidationError> {
  return validate(sessionSchema, data);
}

export type CreateSessionParams = {
  userId: UserId;
  ipAddress: IpAddress;
  userAgent: string;
  rememberMe?: boolean;
};

export function createSession(
  params: CreateSessionParams,
): Result<AggregateOperationResult<Session>, ValidationError> {
  const now = new Date();
  const expirationDays = params.rememberMe ? 30 : 7;
  const expiresAt = new Date(
    now.getTime() + expirationDays * 24 * 60 * 60 * 1000,
  );

  const session: Session = {
    id: generateSessionId(),
    userId: params.userId,
    token: generateSessionToken(),
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
    expiresAt,
    createdAt: now,
    lastActivityAt: now,
  };

  return validate(sessionSchema, session).map((validatedSession) => ({
    data: validatedSession,
    events: [
      createUserLoggedInEvent(
        params.userId,
        validatedSession.id,
        params.ipAddress,
      ),
    ],
  }));
}

export function updateSessionActivity(
  session: Session,
): Result<Session, ValidationError> {
  const updatedSession: Session = {
    ...session,
    lastActivityAt: new Date(),
  };

  return validate(sessionSchema, updatedSession);
}

export type PasswordResetToken = Readonly<{
  id: TokenId;
  userId: UserId;
  token: ResetToken;
  expiresAt: Date;
  usedAt?: Date;
  createdAt: Date;
}>;

export const passwordResetTokenSchema = z.object({
  id: tokenIdSchema,
  userId: userIdSchema,
  token: resetTokenSchema,
  expiresAt: z.date(),
  usedAt: z.date().optional(),
  createdAt: z.date(),
});

export function reconstructPasswordResetToken(
  data: unknown,
): Result<PasswordResetToken, ValidationError> {
  return validate(passwordResetTokenSchema, data);
}

export function createPasswordResetToken(
  userId: UserId,
): Result<PasswordResetToken, ValidationError> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour

  const token: PasswordResetToken = {
    id: generateTokenId(),
    userId,
    token: generateResetToken(),
    expiresAt,
    createdAt: now,
  };

  return validate(passwordResetTokenSchema, token);
}

export function markPasswordResetTokenAsUsed(
  token: PasswordResetToken,
): Result<PasswordResetToken, ValidationError> {
  const updatedToken: PasswordResetToken = {
    ...token,
    usedAt: new Date(),
  };

  return validate(passwordResetTokenSchema, updatedToken);
}

export type EmailVerificationToken = Readonly<{
  id: TokenId;
  userId: UserId;
  email: Email;
  token: VerificationToken;
  expiresAt: Date;
  verifiedAt?: Date;
  createdAt: Date;
}>;

export const emailVerificationTokenSchema = z.object({
  id: tokenIdSchema,
  userId: userIdSchema,
  email: emailSchema,
  token: verificationTokenSchema,
  expiresAt: z.date(),
  verifiedAt: z.date().optional(),
  createdAt: z.date(),
});

export function reconstructEmailVerificationToken(
  data: unknown,
): Result<EmailVerificationToken, ValidationError> {
  return validate(emailVerificationTokenSchema, data);
}

export function createEmailVerificationToken(
  userId: UserId,
  email: Email,
): Result<EmailVerificationToken, ValidationError> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours

  const token: EmailVerificationToken = {
    id: generateTokenId(),
    userId,
    email,
    token: generateVerificationToken(),
    expiresAt,
    createdAt: now,
  };

  return validate(emailVerificationTokenSchema, token);
}

export function markEmailVerificationTokenAsUsed(
  token: EmailVerificationToken,
): Result<EmailVerificationToken, ValidationError> {
  const updatedToken: EmailVerificationToken = {
    ...token,
    verifiedAt: new Date(),
  };

  return validate(emailVerificationTokenSchema, updatedToken);
}
