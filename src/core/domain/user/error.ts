import { AnyError } from "@/lib/error";

// =============================================================================
// Error Codes (小分類)
// =============================================================================

// Repository関連のエラーコード
export const RepositoryErrorCode = {
  // User関連
  USER_NOT_FOUND: "USER_NOT_FOUND",
  USER_ALREADY_EXISTS: "USER_ALREADY_EXISTS",
  EMAIL_ALREADY_EXISTS: "EMAIL_ALREADY_EXISTS",

  // Session関連
  SESSION_NOT_FOUND: "SESSION_NOT_FOUND",
  SESSION_ALREADY_EXISTS: "SESSION_ALREADY_EXISTS",

  // Token関連
  TOKEN_NOT_FOUND: "TOKEN_NOT_FOUND",
  TOKEN_ALREADY_EXISTS: "TOKEN_ALREADY_EXISTS",

  // Profile関連
  PROFILE_NOT_FOUND: "PROFILE_NOT_FOUND",
  PROFILE_ALREADY_EXISTS: "PROFILE_ALREADY_EXISTS",

  // LoginAttempt関連
  LOGIN_ATTEMPT_NOT_FOUND: "LOGIN_ATTEMPT_NOT_FOUND",

  // 汎用
  DATABASE_CONNECTION_FAILED: "DATABASE_CONNECTION_FAILED",
  TRANSACTION_FAILED: "TRANSACTION_FAILED",
  CONSTRAINT_VIOLATION: "CONSTRAINT_VIOLATION",
  OPERATION_FAILED: "OPERATION_FAILED",
} as const;

export type RepositoryErrorCode =
  (typeof RepositoryErrorCode)[keyof typeof RepositoryErrorCode];

// 認証関連のエラーコード
export const AuthenticationErrorCode = {
  // 認証情報
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  INVALID_PASSWORD: "INVALID_PASSWORD",
  INVALID_EMAIL: "INVALID_EMAIL",

  // アカウント状態
  ACCOUNT_LOCKED: "ACCOUNT_LOCKED",
  ACCOUNT_SUSPENDED: "ACCOUNT_SUSPENDED",
  ACCOUNT_DELETED: "ACCOUNT_DELETED",
  EMAIL_NOT_VERIFIED: "EMAIL_NOT_VERIFIED",

  // 2FA関連
  TWO_FACTOR_REQUIRED: "TWO_FACTOR_REQUIRED",
  INVALID_TOTP_CODE: "INVALID_TOTP_CODE",
  INVALID_BACKUP_CODE: "INVALID_BACKUP_CODE",
  TWO_FACTOR_SETUP_REQUIRED: "TWO_FACTOR_SETUP_REQUIRED",

  // パスワード関連
  PASSWORD_HASH_FAILED: "PASSWORD_HASH_FAILED",
  PASSWORD_VERIFICATION_FAILED: "PASSWORD_VERIFICATION_FAILED",
  WEAK_PASSWORD: "WEAK_PASSWORD",
  PASSWORD_REUSE_DETECTED: "PASSWORD_REUSE_DETECTED",

  // ブルートフォース対策
  TOO_MANY_ATTEMPTS: "TOO_MANY_ATTEMPTS",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
} as const;

export type AuthenticationErrorCode =
  (typeof AuthenticationErrorCode)[keyof typeof AuthenticationErrorCode];

// 認可関連のエラーコード
export const AuthorizationErrorCode = {
  // 権限
  INSUFFICIENT_PERMISSIONS: "INSUFFICIENT_PERMISSIONS",
  ROLE_NOT_ALLOWED: "ROLE_NOT_ALLOWED",
  RESOURCE_ACCESS_DENIED: "RESOURCE_ACCESS_DENIED",

  // トークン
  INVALID_TOKEN: "INVALID_TOKEN",
  TOKEN_EXPIRED: "TOKEN_EXPIRED",
  TOKEN_REVOKED: "TOKEN_REVOKED",
  TOKEN_NOT_PROVIDED: "TOKEN_NOT_PROVIDED",

  // セッション
  SESSION_EXPIRED: "SESSION_EXPIRED",
  SESSION_REVOKED: "SESSION_REVOKED",
  SESSION_NOT_ACTIVE: "SESSION_NOT_ACTIVE",

  // 操作権限
  OPERATION_NOT_ALLOWED: "OPERATION_NOT_ALLOWED",
  OWNER_MISMATCH: "OWNER_MISMATCH",
} as const;

export type AuthorizationErrorCode =
  (typeof AuthorizationErrorCode)[keyof typeof AuthorizationErrorCode];

// セッション関連のエラーコード
export const SessionErrorCode = {
  // セッション作成
  SESSION_CREATION_FAILED: "SESSION_CREATION_FAILED",
  SESSION_LIMIT_EXCEEDED: "SESSION_LIMIT_EXCEEDED",
  CONCURRENT_SESSION_DETECTED: "CONCURRENT_SESSION_DETECTED",

  // セッション管理
  SESSION_UPDATE_FAILED: "SESSION_UPDATE_FAILED",
  SESSION_DELETION_FAILED: "SESSION_DELETION_FAILED",
  SESSION_REFRESH_FAILED: "SESSION_REFRESH_FAILED",

  // セッション検証
  INVALID_SESSION_TOKEN: "INVALID_SESSION_TOKEN",
  SESSION_VALIDATION_FAILED: "SESSION_VALIDATION_FAILED",
  DEVICE_MISMATCH: "DEVICE_MISMATCH",
  IP_MISMATCH: "IP_MISMATCH",
} as const;

export type SessionErrorCode =
  (typeof SessionErrorCode)[keyof typeof SessionErrorCode];

// 外部サービス関連のエラーコード
export const ExternalServiceErrorCode = {
  // Email
  EMAIL_SEND_FAILED: "EMAIL_SEND_FAILED",
  EMAIL_TEMPLATE_NOT_FOUND: "EMAIL_TEMPLATE_NOT_FOUND",
  EMAIL_SERVICE_UNAVAILABLE: "EMAIL_SERVICE_UNAVAILABLE",

  // Storage
  STORAGE_UPLOAD_FAILED: "STORAGE_UPLOAD_FAILED",
  STORAGE_DELETE_FAILED: "STORAGE_DELETE_FAILED",
  STORAGE_SERVICE_UNAVAILABLE: "STORAGE_SERVICE_UNAVAILABLE",
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  UNSUPPORTED_FILE_TYPE: "UNSUPPORTED_FILE_TYPE",

  // 2FA Service
  TOTP_GENERATION_FAILED: "TOTP_GENERATION_FAILED",
  QR_CODE_GENERATION_FAILED: "QR_CODE_GENERATION_FAILED",
  BACKUP_CODE_GENERATION_FAILED: "BACKUP_CODE_GENERATION_FAILED",
} as const;

export type ExternalServiceErrorCode =
  (typeof ExternalServiceErrorCode)[keyof typeof ExternalServiceErrorCode];

// =============================================================================
// Error Classes (大分類)
// =============================================================================

export class UserRepositoryError extends AnyError {
  override readonly name = "UserRepositoryError";
  readonly code: RepositoryErrorCode;

  constructor(code: RepositoryErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class AuthenticationError extends AnyError {
  override readonly name = "AuthenticationError";
  readonly code: AuthenticationErrorCode;

  constructor(code: AuthenticationErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class AuthorizationError extends AnyError {
  override readonly name = "AuthorizationError";
  readonly code: AuthorizationErrorCode;

  constructor(code: AuthorizationErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class SessionError extends AnyError {
  override readonly name = "SessionError";
  readonly code: SessionErrorCode;

  constructor(code: SessionErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class ExternalServiceError extends AnyError {
  override readonly name = "ExternalServiceError";
  readonly code: ExternalServiceErrorCode;

  constructor(
    code: ExternalServiceErrorCode,
    message: string,
    cause?: unknown,
  ) {
    super(message, cause);
    this.code = code;
  }
}

// =============================================================================
// Error Factory Functions (ヘルパー関数)
// =============================================================================

export const RepositoryErrors = {
  userNotFound: (userId: string) =>
    new UserRepositoryError(
      RepositoryErrorCode.USER_NOT_FOUND,
      `User with ID ${userId} not found`,
    ),

  emailAlreadyExists: (email: string) =>
    new UserRepositoryError(
      RepositoryErrorCode.EMAIL_ALREADY_EXISTS,
      `Email ${email} is already registered`,
    ),

  sessionNotFound: (sessionId: string) =>
    new UserRepositoryError(
      RepositoryErrorCode.SESSION_NOT_FOUND,
      `Session with ID ${sessionId} not found`,
    ),

  tokenNotFound: (token: string) =>
    new UserRepositoryError(
      RepositoryErrorCode.TOKEN_NOT_FOUND,
      `Token ${token} not found or expired`,
    ),

  databaseError: (operation: string, cause?: unknown) =>
    new UserRepositoryError(
      RepositoryErrorCode.DATABASE_CONNECTION_FAILED,
      `Database operation failed: ${operation}`,
      cause,
    ),
} as const;

export const AuthenticationErrors = {
  invalidCredentials: () =>
    new AuthenticationError(
      AuthenticationErrorCode.INVALID_CREDENTIALS,
      "Invalid email or password",
    ),

  accountLocked: (email: string) =>
    new AuthenticationError(
      AuthenticationErrorCode.ACCOUNT_LOCKED,
      `Account ${email} has been locked due to multiple failed login attempts`,
    ),

  emailNotVerified: (email: string) =>
    new AuthenticationError(
      AuthenticationErrorCode.EMAIL_NOT_VERIFIED,
      `Email ${email} has not been verified`,
    ),

  twoFactorRequired: () =>
    new AuthenticationError(
      AuthenticationErrorCode.TWO_FACTOR_REQUIRED,
      "Two-factor authentication code required",
    ),

  invalidTotpCode: () =>
    new AuthenticationError(
      AuthenticationErrorCode.INVALID_TOTP_CODE,
      "Invalid or expired two-factor authentication code",
    ),

  tooManyAttempts: (email: string) =>
    new AuthenticationError(
      AuthenticationErrorCode.TOO_MANY_ATTEMPTS,
      `Too many failed login attempts for ${email}. Please try again later`,
    ),
} as const;

export const AuthorizationErrors = {
  insufficientPermissions: () =>
    new AuthorizationError(
      AuthorizationErrorCode.INSUFFICIENT_PERMISSIONS,
      "Insufficient permissions to perform this action",
    ),

  sessionExpired: () =>
    new AuthorizationError(
      AuthorizationErrorCode.SESSION_EXPIRED,
      "Session has expired. Please login again",
    ),

  invalidToken: () =>
    new AuthorizationError(
      AuthorizationErrorCode.INVALID_TOKEN,
      "Invalid or malformed token",
    ),

  tokenExpired: () =>
    new AuthorizationError(
      AuthorizationErrorCode.TOKEN_EXPIRED,
      "Token has expired",
    ),

  ownerMismatch: (resourceType: string) =>
    new AuthorizationError(
      AuthorizationErrorCode.OWNER_MISMATCH,
      `You are not the owner of this ${resourceType}`,
    ),
} as const;

export const SessionErrors = {
  sessionLimitExceeded: (limit: number) =>
    new SessionError(
      SessionErrorCode.SESSION_LIMIT_EXCEEDED,
      `Maximum number of active sessions (${limit}) exceeded`,
    ),

  concurrentSession: () =>
    new SessionError(
      SessionErrorCode.CONCURRENT_SESSION_DETECTED,
      "Concurrent session detected from another device",
    ),

  invalidSessionToken: () =>
    new SessionError(
      SessionErrorCode.INVALID_SESSION_TOKEN,
      "Invalid or corrupted session token",
    ),

  deviceMismatch: () =>
    new SessionError(
      SessionErrorCode.DEVICE_MISMATCH,
      "Session device mismatch detected",
    ),
} as const;

export const ExternalServiceErrors = {
  emailSendFailed: (reason?: string) =>
    new ExternalServiceError(
      ExternalServiceErrorCode.EMAIL_SEND_FAILED,
      `Failed to send email${reason ? `: ${reason}` : ""}`,
    ),

  storageUploadFailed: (filename: string, cause?: unknown) =>
    new ExternalServiceError(
      ExternalServiceErrorCode.STORAGE_UPLOAD_FAILED,
      `Failed to upload file: ${filename}`,
      cause,
    ),

  fileTooLarge: (maxSize: string) =>
    new ExternalServiceError(
      ExternalServiceErrorCode.FILE_TOO_LARGE,
      `File size exceeds maximum limit of ${maxSize}`,
    ),

  unsupportedFileType: (type: string) =>
    new ExternalServiceError(
      ExternalServiceErrorCode.UNSUPPORTED_FILE_TYPE,
      `File type ${type} is not supported`,
    ),
} as const;

// =============================================================================
// Type Guards
// =============================================================================

export function isUserRepositoryError(
  error: unknown,
): error is UserRepositoryError {
  return error instanceof UserRepositoryError;
}

export function isAuthenticationError(
  error: unknown,
): error is AuthenticationError {
  return error instanceof AuthenticationError;
}

export function isAuthorizationError(
  error: unknown,
): error is AuthorizationError {
  return error instanceof AuthorizationError;
}

export function isSessionError(error: unknown): error is SessionError {
  return error instanceof SessionError;
}

export function isExternalServiceError(
  error: unknown,
): error is ExternalServiceError {
  return error instanceof ExternalServiceError;
}
