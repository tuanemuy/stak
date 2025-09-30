import { AnyError } from "@/lib/error";

export const RepositoryErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  ALREADY_EXISTS: "ALREADY_EXISTS",
  DATABASE_CONNECTION_FAILED: "DATABASE_CONNECTION_FAILED",
  TRANSACTION_FAILED: "TRANSACTION_FAILED",
  CONSTRAINT_VIOLATION: "CONSTRAINT_VIOLATION",
  OPERATION_FAILED: "OPERATION_FAILED",
  VALIDATION_FAILED: "VALIDATION_FAILED",
} as const;
export type RepositoryErrorCode =
  (typeof RepositoryErrorCode)[keyof typeof RepositoryErrorCode];

export class RepositoryError extends AnyError {
  override readonly name = "RepositoryError";
  readonly code: RepositoryErrorCode;

  constructor(code: RepositoryErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class ExternalServiceError extends AnyError {
  override readonly name = "ExternalServiceError";
  readonly serviceName: string;

  constructor(serviceName: string, message: string, cause?: unknown) {
    super(message, cause);
    this.serviceName = serviceName;
  }
}
