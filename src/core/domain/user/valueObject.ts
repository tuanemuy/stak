import bcrypt from "bcryptjs";
import { v7 as uuidv7 } from "uuid";
import * as z from "zod";

export const userIdSchema = z.string().uuid().brand<"UserId">();
export type UserId = z.infer<typeof userIdSchema>;

export function generateUserId(): UserId {
  return uuidv7() as UserId;
}

export const sessionIdSchema = z.string().uuid().brand<"SessionId">();
export type SessionId = z.infer<typeof sessionIdSchema>;

export function generateSessionId(): SessionId {
  return uuidv7() as SessionId;
}

export const tokenIdSchema = z.string().uuid().brand<"TokenId">();
export type TokenId = z.infer<typeof tokenIdSchema>;

export function generateTokenId(): TokenId {
  return uuidv7() as TokenId;
}

export const emailSchema = z.string().email().toLowerCase().brand<"Email">();
export type Email = z.infer<typeof emailSchema>;

export function createEmail(value: string): Email | null {
  const result = emailSchema.safeParse(value.toLowerCase());
  return result.success ? result.data : null;
}

export function getEmailDomain(email: Email): string {
  return email.split("@")[1];
}

export const usernameSchema = z
  .string()
  .min(3)
  .max(30)
  .regex(/^[a-zA-Z0-9_]+$/)
  .brand<"Username">();
export type Username = z.infer<typeof usernameSchema>;

export const hashedPasswordSchema = z.string().brand<"HashedPassword">();
export type HashedPassword = z.infer<typeof hashedPasswordSchema>;

export async function hashPassword(
  plainPassword: string,
): Promise<HashedPassword> {
  const passwordSchema = z
    .string()
    .min(8)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/);

  passwordSchema.parse(plainPassword);
  const hashed = await bcrypt.hash(plainPassword, 10);
  return hashed as HashedPassword;
}

export async function verifyPassword(
  hashedPassword: HashedPassword,
  plainPassword: string,
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export const userProfileSchema = z.object({
  displayName: z.string().min(1).max(100),
  avatarUrl: z.string().url().optional(),
  bio: z.string().max(500).optional(),
  website: z.string().url().optional(),
  location: z.string().max(100).optional(),
});
export type UserProfile = z.infer<typeof userProfileSchema>;

export enum PlanType {
  FREE = "free",
  PRO = "pro",
  ENTERPRISE = "enterprise",
}

export const planTypeSchema = z.nativeEnum(PlanType);

export const planLimitsSchema = z.object({
  maxProjects: z.number().positive(),
  maxPagesPerProject: z.number().positive(),
  maxComponentsPerPage: z.number().positive(),
  customDomainEnabled: z.boolean(),
  analyticsEnabled: z.boolean(),
  teamMembersAllowed: z.number().nonnegative(),
});
export type PlanLimits = z.infer<typeof planLimitsSchema>;

export const userPlanSchema = z.object({
  type: planTypeSchema,
  startedAt: z.date(),
  expiresAt: z.date().optional(),
  limits: planLimitsSchema,
});
export type UserPlan = z.infer<typeof userPlanSchema>;

export const DEFAULT_PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  [PlanType.FREE]: {
    maxProjects: 3,
    maxPagesPerProject: 10,
    maxComponentsPerPage: 50,
    customDomainEnabled: false,
    analyticsEnabled: false,
    teamMembersAllowed: 0,
  },
  [PlanType.PRO]: {
    maxProjects: 10,
    maxPagesPerProject: 100,
    maxComponentsPerPage: 200,
    customDomainEnabled: true,
    analyticsEnabled: true,
    teamMembersAllowed: 5,
  },
  [PlanType.ENTERPRISE]: {
    maxProjects: Number.POSITIVE_INFINITY,
    maxPagesPerProject: Number.POSITIVE_INFINITY,
    maxComponentsPerPage: Number.POSITIVE_INFINITY,
    customDomainEnabled: true,
    analyticsEnabled: true,
    teamMembersAllowed: Number.POSITIVE_INFINITY,
  },
};

export enum UserStatus {
  ACTIVE = "active",
  SUSPENDED = "suspended",
  DELETED = "deleted",
}

export const userStatusSchema = z.nativeEnum(UserStatus);

export const sessionTokenSchema = z.string().min(64).brand<"SessionToken">();
export type SessionToken = z.infer<typeof sessionTokenSchema>;

export function generateSessionToken(): SessionToken {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 64; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token as SessionToken;
}

export const resetTokenSchema = z.string().min(32).brand<"ResetToken">();
export type ResetToken = z.infer<typeof resetTokenSchema>;

export function generateResetToken(): ResetToken {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token as ResetToken;
}

export const verificationTokenSchema = z
  .string()
  .min(32)
  .brand<"VerificationToken">();
export type VerificationToken = z.infer<typeof verificationTokenSchema>;

export function generateVerificationToken(): VerificationToken {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token as VerificationToken;
}

export const ipAddressSchema = z
  .string()
  .regex(
    /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/,
  )
  .brand<"IpAddress">();
export type IpAddress = z.infer<typeof ipAddressSchema>;

export const twoFactorCodeSchema = z
  .string()
  .regex(/^\d{6}$/)
  .brand<"TwoFactorCode">();
export type TwoFactorCode = z.infer<typeof twoFactorCodeSchema>;

export const twoFactorSecretSchema = z
  .string()
  .min(16)
  .brand<"TwoFactorSecret">();
export type TwoFactorSecret = z.infer<typeof twoFactorSecretSchema>;

export const qrCodeSchema = z
  .string()
  .startsWith("data:image/")
  .brand<"QRCode">();
export type QRCode = z.infer<typeof qrCodeSchema>;
