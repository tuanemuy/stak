import jwt from "jsonwebtoken";
import { err, ok, type Result } from "neverthrow";
import type { TokenService } from "@/core/domain/user/ports/tokenService";
import type {
  RefreshToken,
  RefreshTokenPayload,
  SessionToken,
  SessionTokenPayload,
  UserId,
} from "@/core/domain/user/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";

const SESSION_TOKEN_EXPIRY = "24h"; // 24 hours
const REFRESH_TOKEN_EXPIRY = "30d"; // 30 days

export class JwtTokenService implements TokenService {
  constructor(
    private readonly sessionSecret: string,
    private readonly refreshSecret: string,
  ) {}

  generateSessionToken(
    userId: UserId,
  ): Result<SessionToken, ExternalServiceError> {
    try {
      const now = Math.floor(Date.now() / 1000);
      const token = jwt.sign(
        {
          userId,
          iat: now,
        },
        this.sessionSecret,
        {
          expiresIn: SESSION_TOKEN_EXPIRY,
        },
      );

      return ok(token as SessionToken);
    } catch (error) {
      return err(
        new ExternalServiceError(
          "jwt",
          "Failed to generate session token",
          error,
        ),
      );
    }
  }

  generateRefreshToken(
    userId: UserId,
  ): Result<RefreshToken, ExternalServiceError> {
    try {
      const now = Math.floor(Date.now() / 1000);
      const token = jwt.sign(
        {
          userId,
          iat: now,
        },
        this.refreshSecret,
        {
          expiresIn: REFRESH_TOKEN_EXPIRY,
        },
      );

      return ok(token as RefreshToken);
    } catch (error) {
      return err(
        new ExternalServiceError(
          "jwt",
          "Failed to generate refresh token",
          error,
        ),
      );
    }
  }

  verifySessionToken(
    token: SessionToken,
  ): Result<SessionTokenPayload, ExternalServiceError> {
    try {
      const payload = jwt.verify(token, this.sessionSecret) as {
        userId: UserId;
        iat: number;
        exp: number;
      };

      return ok({
        userId: payload.userId,
        iat: payload.iat,
        exp: payload.exp,
      });
    } catch (error) {
      return err(
        new ExternalServiceError(
          "jwt",
          "Failed to verify session token",
          error,
        ),
      );
    }
  }

  verifyRefreshToken(
    token: RefreshToken,
  ): Result<RefreshTokenPayload, ExternalServiceError> {
    try {
      const payload = jwt.verify(token, this.refreshSecret) as {
        userId: UserId;
        iat: number;
        exp: number;
      };

      return ok({
        userId: payload.userId,
        iat: payload.iat,
        exp: payload.exp,
      });
    } catch (error) {
      return err(
        new ExternalServiceError(
          "jwt",
          "Failed to verify refresh token",
          error,
        ),
      );
    }
  }
}
