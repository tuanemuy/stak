import type { Result } from "neverthrow";
import { v7 as uuidv7 } from "uuid";
import type * as z from "zod";
import type { ValidationError } from "@/core/error/domain";
import { validate } from "@/lib/validation";
import {
  type authenticateUserParamsSchema,
  type changePasswordParamsSchema,
  createSessionParamsSchema,
  createUserParamsSchema,
  loginAttemptSchema,
  passwordResetTokenSchema,
  sessionSchema,
  updateUserProfileParamsSchema,
  userProfileSchema,
  userSchema,
} from "./schema";
import type {
  Email,
  HashedPassword,
  SessionStatus,
  UserId,
  UserRole,
  UserStatus,
} from "./valueObject";
import {
  generateResetToken,
  generateSessionId,
  generateSessionToken,
  generateUserId,
} from "./valueObject";

// =============================================================================
// Entity Types
// =============================================================================

export type User = z.infer<typeof userSchema>;
export type UserProfile = z.infer<typeof userProfileSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type LoginAttempt = z.infer<typeof loginAttemptSchema>;
export type PasswordResetToken = z.infer<typeof passwordResetTokenSchema>;

export type CreateUserParams = z.infer<typeof createUserParamsSchema>;
export type AuthenticateUserParams = z.infer<
  typeof authenticateUserParamsSchema
>;
export type UpdateUserProfileParams = z.infer<
  typeof updateUserProfileParamsSchema
>;
export type ChangePasswordParams = z.infer<typeof changePasswordParamsSchema>;
export type CreateSessionParams = z.infer<typeof createSessionParamsSchema>;

// =============================================================================
// Entity Reconstruction Functions
// =============================================================================

export function reconstructUser(data: {
  id: string;
  email: string;
  hashedPassword: string;
  role: string;
  status: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): Result<User, ValidationError<User>> {
  return validate(userSchema, data);
}

export function reconstructUserProfile(data: {
  id: string;
  userId: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  website: string | null;
  location: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Result<UserProfile, ValidationError<UserProfile>> {
  return validate(userProfileSchema, data);
}

export function reconstructSession(data: {
  id: string;
  userId: string;
  token: string;
  status: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: Date;
  lastAccessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}): Result<Session, ValidationError<Session>> {
  return validate(sessionSchema, data);
}

export function reconstructLoginAttempt(data: {
  id: string;
  email: string;
  isSuccess: boolean;
  ipAddress: string | null;
  userAgent: string | null;
  failureReason: string | null;
  createdAt: Date;
}): Result<LoginAttempt, ValidationError<LoginAttempt>> {
  return validate(loginAttemptSchema, data);
}

export function reconstructPasswordResetToken(data: {
  id: string;
  userId: string;
  token: string;
  isUsed: boolean;
  expiresAt: Date;
  createdAt: Date;
}): Result<PasswordResetToken, ValidationError<PasswordResetToken>> {
  return validate(passwordResetTokenSchema, data);
}

// =============================================================================
// Entity Creation Functions
// =============================================================================

export function createUser(
  params: CreateUserParams,
  hashedPassword: HashedPassword,
): Result<User, ValidationError<CreateUserParams | User>> {
  return validate(createUserParamsSchema, params).andThen((validated) => {
    const now = new Date();
    const user: User = {
      id: generateUserId(),
      email: validated.email,
      hashedPassword,
      role: "user" as UserRole,
      status: "pending_verification" as UserStatus,
      emailVerified: false,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };

    return validate(userSchema, user);
  });
}

export function createInitialUserProfile(
  userId: UserId,
  name: string,
): Result<UserProfile, ValidationError<UserProfile>> {
  const now = new Date();
  const profile: UserProfile = {
    id: generateUserId(),
    userId,
    name,
    bio: null,
    avatarUrl: null,
    website: null,
    location: null,
    createdAt: now,
    updatedAt: now,
  };

  return validate(userProfileSchema, profile);
}

export function createSession(
  params: CreateSessionParams,
): Result<Session, ValidationError<CreateSessionParams | Session>> {
  return validate(createSessionParamsSchema, params).andThen((validated) => {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + validated.expiresIn * 1000);

    const session: Session = {
      id: generateSessionId(),
      userId: validated.userId,
      token: generateSessionToken(),
      status: "active" as SessionStatus,
      userAgent: validated.userAgent || null,
      ipAddress: validated.ipAddress || null,
      expiresAt,
      lastAccessedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    return validate(sessionSchema, session);
  });
}

export function createLoginAttempt(
  email: Email,
  isSuccess: boolean,
  ipAddress?: string,
  userAgent?: string,
  failureReason?: string,
): Result<LoginAttempt, ValidationError<LoginAttempt>> {
  const now = new Date();
  const attempt: LoginAttempt = {
    id: uuidv7(),
    email,
    isSuccess,
    ipAddress: ipAddress || null,
    userAgent: userAgent || null,
    failureReason: failureReason || null,
    createdAt: now,
  };

  return validate(loginAttemptSchema, attempt);
}

export function createPasswordResetToken(
  userId: UserId,
  expiresIn: number = 60 * 60, // 1 hour in seconds
): Result<PasswordResetToken, ValidationError<PasswordResetToken>> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiresIn * 1000);

  const token: PasswordResetToken = {
    id: uuidv7(),
    userId,
    token: generateResetToken(),
    isUsed: false,
    expiresAt,
    createdAt: now,
  };

  return validate(passwordResetTokenSchema, token);
}

// =============================================================================
// Entity Update Functions
// =============================================================================

export function updateUserProfile(
  profile: UserProfile,
  params: UpdateUserProfileParams,
): Result<UserProfile, ValidationError<UpdateUserProfileParams | UserProfile>> {
  return validate(updateUserProfileParamsSchema, params).andThen(
    (validated) => {
      const updatedProfile: UserProfile = {
        ...profile,
        name: validated.name ?? profile.name,
        bio: validated.bio ?? profile.bio,
        website: validated.website ?? profile.website,
        location: validated.location ?? profile.location,
        updatedAt: new Date(),
      };

      return validate(userProfileSchema, updatedProfile);
    },
  );
}

export function updateUserLastLogin(
  user: User,
): Result<User, ValidationError<User>> {
  const updatedUser: User = {
    ...user,
    lastLoginAt: new Date(),
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser);
}

export function updateUserPassword(
  user: User,
  newHashedPassword: HashedPassword,
): Result<User, ValidationError<User>> {
  const updatedUser: User = {
    ...user,
    hashedPassword: newHashedPassword,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser);
}

export function verifyUserEmail(
  user: User,
): Result<User, ValidationError<User>> {
  const updatedUser: User = {
    ...user,
    emailVerified: true,
    status: "active" as UserStatus,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser);
}

export function enableTwoFactor(
  user: User,
  secret: string,
): Result<User, ValidationError<User>> {
  const updatedUser: User = {
    ...user,
    twoFactorEnabled: true,
    twoFactorSecret: secret,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser);
}

export function disableTwoFactor(
  user: User,
): Result<User, ValidationError<User>> {
  const updatedUser: User = {
    ...user,
    twoFactorEnabled: false,
    twoFactorSecret: null,
    updatedAt: new Date(),
  };

  return validate(userSchema, updatedUser);
}

export function expireSession(
  session: Session,
): Result<Session, ValidationError<Session>> {
  const updatedSession: Session = {
    ...session,
    status: "expired" as SessionStatus,
    updatedAt: new Date(),
  };

  return validate(sessionSchema, updatedSession);
}

export function revokeSession(
  session: Session,
): Result<Session, ValidationError<Session>> {
  const updatedSession: Session = {
    ...session,
    status: "revoked" as SessionStatus,
    updatedAt: new Date(),
  };

  return validate(sessionSchema, updatedSession);
}

export function updateSessionAccess(
  session: Session,
): Result<Session, ValidationError<Session>> {
  const updatedSession: Session = {
    ...session,
    lastAccessedAt: new Date(),
    updatedAt: new Date(),
  };

  return validate(sessionSchema, updatedSession);
}

export function markResetTokenAsUsed(
  token: PasswordResetToken,
): Result<PasswordResetToken, ValidationError<PasswordResetToken>> {
  const updatedToken: PasswordResetToken = {
    ...token,
    isUsed: true,
  };

  return validate(passwordResetTokenSchema, updatedToken);
}
