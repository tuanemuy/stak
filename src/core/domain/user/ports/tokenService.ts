import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type {
  RefreshToken,
  RefreshTokenPayload,
  SessionToken,
  SessionTokenPayload,
  UserId,
} from "../valueObject";

export interface TokenService {
  generateSessionToken(
    userId: UserId,
  ): Result<SessionToken, ExternalServiceError>;
  generateRefreshToken(
    userId: UserId,
  ): Result<RefreshToken, ExternalServiceError>;
  verifySessionToken(
    token: SessionToken,
  ): Result<SessionTokenPayload, ExternalServiceError>;
  verifyRefreshToken(
    token: RefreshToken,
  ): Result<RefreshTokenPayload, ExternalServiceError>;
}
