import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type { Email } from "../valueObject";

export interface OAuthUser {
  email: Email;
  name?: string;
  avatarUrl?: string;
  providerId: string;
  provider: string;
}

export interface AuthProvider {
  authenticate(
    provider: string,
    token: string,
  ): Promise<Result<OAuthUser, ExternalServiceError>>;
  getAuthorizationUrl(provider: string, redirectUri: string): string;
  exchangeCodeForToken(
    provider: string,
    code: string,
    redirectUri: string,
  ): Promise<Result<string, ExternalServiceError>>;
}
