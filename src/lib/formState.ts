import type { AnyError } from "./error";

/**
 * FormState type for Server Actions
 * Used with useActionState hook
 */
export type FormState<TResult = unknown> = {
  input?: unknown;
  result?: TResult;
  error: AnyError | null;
};
