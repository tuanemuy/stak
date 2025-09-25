import { AnyError } from "@/lib/error";

export type { ValidationError } from "@/lib/validation";

export class BusinessRuleViolationError extends AnyError {
  override readonly name = "BusinessRuleViolationError";
  readonly code?: string;

  constructor(message: string, code?: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class RepositoryError extends AnyError {
  override readonly name = "RepositoryError";
  readonly code?: string;

  constructor(message: string, code?: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}

export class AccessControlError extends AnyError {
  override readonly name = "AccessControlError";
  readonly code?: string;

  constructor(message: string, code?: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}
