import { v7 as uuidv7 } from "uuid";
import * as z from "zod";

// UserId
export const userIdSchema = z.string().uuid().brand<"UserId">();
export type UserId = z.infer<typeof userIdSchema>;

export function generateUserId(): UserId {
  return uuidv7() as UserId;
}

// Email
export const emailSchema = z.string().email().max(254).brand<"Email">();
export type Email = z.infer<typeof emailSchema>;

// Password (plain text, for temporary use only)
export const passwordSchema = z
  .string()
  .min(8)
  .max(128)
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])/,
    "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  )
  .brand<"Password">();
export type Password = z.infer<typeof passwordSchema>;

// PasswordHash (bcrypt hashed password)
export const passwordHashSchema = z.string().brand<"PasswordHash">();
export type PasswordHash = z.infer<typeof passwordHashSchema>;

// UserName
export const userNameSchema = z.string().min(1).max(100).brand<"UserName">();
export type UserName = z.infer<typeof userNameSchema>;

// AvatarUrl
export const avatarUrlSchema = z
  .string()
  .url()
  .startsWith("https://")
  .brand<"AvatarUrl">();
export type AvatarUrl = z.infer<typeof avatarUrlSchema>;

// UserStatus
export const userStatusSchema = z.enum(["active", "suspended", "deleted"]);
export type UserStatus = z.infer<typeof userStatusSchema>;

// SessionToken (JWT)
export const sessionTokenSchema = z.string().brand<"SessionToken">();
export type SessionToken = z.infer<typeof sessionTokenSchema>;

export type SessionTokenPayload = {
  userId: UserId;
  iat: number;
  exp: number;
};

// RefreshToken (JWT)
export const refreshTokenSchema = z.string().brand<"RefreshToken">();
export type RefreshToken = z.infer<typeof refreshTokenSchema>;

export type RefreshTokenPayload = {
  userId: UserId;
  iat: number;
  exp: number;
};

// PasswordResetToken (32 bytes hex)
export const passwordResetTokenSchema = z
  .string()
  .length(64)
  .regex(/^[0-9a-f]+$/)
  .brand<"PasswordResetToken">();
export type PasswordResetToken = z.infer<typeof passwordResetTokenSchema>;
