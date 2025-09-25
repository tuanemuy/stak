import type { Result } from "neverthrow";
import type { ExternalServiceError } from "../error";

export interface TwoFactorAuthService {
  /**
   * Generate a new TOTP secret for a user
   */
  generateSecret(): Result<string, ExternalServiceError>;

  /**
   * Generate a QR code URL for setting up 2FA
   */
  generateQRCodeUrl(
    secret: string,
    accountName: string,
    issuer: string,
  ): Result<string, ExternalServiceError>;

  /**
   * Verify a TOTP code against a secret
   */
  verifyTOTP(
    code: string,
    secret: string,
    window?: number,
  ): Result<boolean, ExternalServiceError>;

  /**
   * Generate backup codes for 2FA recovery
   */
  generateBackupCodes(count?: number): Result<string[], ExternalServiceError>;

  /**
   * Verify a backup code
   */
  verifyBackupCode(
    code: string,
    hashedBackupCodes: string[],
  ): Result<
    { isValid: boolean; remainingCodes: string[] },
    ExternalServiceError
  >;
}
