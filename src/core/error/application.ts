import { AnyError } from "@/lib/error";

export const ApplicationErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  CONFLICT: "CONFLICT",
  INVALID_STATE: "INVALID_STATE",
  INVALID_INPUT: "INVALID_INPUT",
  UNEXPECTED: "UNEXPECTED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  // Add more as needed
} as const;
export type ApplicationErrorCode =
  (typeof ApplicationErrorCode)[keyof typeof ApplicationErrorCode];

export class ApplicationError extends AnyError {
  override readonly name = "ApplicationError";
  readonly code: ApplicationErrorCode;

  constructor(code: ApplicationErrorCode, message: string, cause?: unknown) {
    super(message, cause);
    this.code = code;
  }
}
