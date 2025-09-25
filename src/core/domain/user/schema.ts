import * as z from "zod";

export const userIdSchema = z.uuid().brand<"UserId">();
export const emailSchema = z.email().toLowerCase();
export const hashedPasswordSchema = z.string().min(1).brand<"HashedPassword">();
export const sessionIdSchema = z.uuid().brand<"SessionId">();
export const sessionTokenSchema = z.string().min(1).brand<"SessionToken">();
export const resetTokenSchema = z.string().min(1).brand<"ResetToken">();

export const userRoleSchema = z.enum(["admin", "user", "creator"]);
export const userStatusSchema = z.enum([
  "active",
  "suspended",
  "deleted",
  "pending_verification",
]);
export const sessionStatusSchema = z.enum(["active", "expired", "revoked"]);

// User entity schema
export const userSchema = z.object({
  id: userIdSchema,
  email: emailSchema,
  hashedPassword: hashedPasswordSchema,
  role: userRoleSchema,
  status: userStatusSchema,
  emailVerified: z.boolean(),
  twoFactorEnabled: z.boolean(),
  twoFactorSecret: z.string().nullable(),
  lastLoginAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// UserProfile entity schema
export const userProfileSchema = z.object({
  id: userIdSchema,
  userId: userIdSchema,
  name: z.string().min(1).max(100),
  bio: z.string().max(500).nullable(),
  avatarUrl: z.url().nullable(),
  website: z.url().nullable(),
  location: z.string().max(100).nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Session entity schema
export const sessionSchema = z.object({
  id: sessionIdSchema,
  userId: userIdSchema,
  token: sessionTokenSchema,
  status: sessionStatusSchema,
  userAgent: z.string().nullable(),
  ipAddress: z.string().nullable(),
  expiresAt: z.date(),
  lastAccessedAt: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// LoginAttempt entity schema
export const loginAttemptSchema = z.object({
  id: z.string().uuid(),
  email: emailSchema,
  isSuccess: z.boolean(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  failureReason: z.string().nullable(),
  createdAt: z.date(),
});

// PasswordResetToken entity schema
export const passwordResetTokenSchema = z.object({
  id: z.uuid(),
  userId: userIdSchema,
  token: resetTokenSchema,
  isUsed: z.boolean(),
  expiresAt: z.date(),
  createdAt: z.date(),
});

// Request/Response DTOs
export const createUserParamsSchema = z.object({
  email: emailSchema,
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(100),
  acceptedTerms: z
    .boolean()
    .refine((val) => val === true, "Terms must be accepted"),
});

export const authenticateUserParamsSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
  userAgent: z.string().optional(),
  ipAddress: z.string().optional(),
});

export const updateUserProfileParamsSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
  website: z.url().optional(),
  location: z.string().max(100).optional(),
});

export const changePasswordParamsSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const createSessionParamsSchema = z.object({
  userId: userIdSchema,
  userAgent: z.string().optional(),
  ipAddress: z.string().optional(),
  expiresIn: z
    .number()
    .int()
    .positive()
    .default(30 * 24 * 60 * 60), // 30 days in seconds
});
