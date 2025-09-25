import { v7 as uuidv7 } from "uuid";
import type * as z from "zod";
import type {
  emailSchema,
  hashedPasswordSchema,
  resetTokenSchema,
  sessionIdSchema,
  sessionStatusSchema,
  sessionTokenSchema,
  userIdSchema,
  userRoleSchema,
  userStatusSchema,
} from "./schema";

// =============================================================================
// Value Object Types
// =============================================================================

export type UserId = z.infer<typeof userIdSchema>;
export type Email = z.infer<typeof emailSchema>;
export type HashedPassword = z.infer<typeof hashedPasswordSchema>;
export type SessionId = z.infer<typeof sessionIdSchema>;
export type SessionToken = z.infer<typeof sessionTokenSchema>;
export type ResetToken = z.infer<typeof resetTokenSchema>;

export type UserRole = z.infer<typeof userRoleSchema>;
export type UserStatus = z.infer<typeof userStatusSchema>;
export type SessionStatus = z.infer<typeof sessionStatusSchema>;

// =============================================================================
// Value Object Generators
// =============================================================================

export function generateUserId(): UserId {
  return uuidv7() as UserId;
}

export function generateSessionId(): SessionId {
  return uuidv7() as SessionId;
}

export function generateSessionToken(): SessionToken {
  // Generate a cryptographically secure random token
  const buffer = new Uint8Array(32);
  crypto.getRandomValues(buffer);
  return Array.from(buffer, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  ) as SessionToken;
}

export function generateResetToken(): ResetToken {
  const buffer = new Uint8Array(32);
  crypto.getRandomValues(buffer);
  return Array.from(buffer, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  ) as ResetToken;
}
