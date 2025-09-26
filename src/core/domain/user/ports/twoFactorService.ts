import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type {
  QRCode,
  TwoFactorCode,
  TwoFactorSecret,
  UserId,
} from "../valueObject";

export interface TwoFactorService {
  generateSecret(
    userId: UserId,
  ): Promise<Result<TwoFactorSecret, ExternalServiceError>>;
  generateQRCode(
    secret: TwoFactorSecret,
    email: string,
  ): Promise<Result<QRCode, ExternalServiceError>>;
  verifyCode(
    secret: TwoFactorSecret,
    code: TwoFactorCode,
  ): Promise<Result<boolean, ExternalServiceError>>;
  generateBackupCodes(
    count: number,
  ): Promise<Result<string[], ExternalServiceError>>;
}
