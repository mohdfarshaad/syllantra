/**
 * Shared contracts for Server Actions.
 *
 * Server Actions never throw across the network boundary: they return a
 * discriminated union so the client can render an error without losing the
 * underlying message or HTTP status.
 */

export type ActionErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "UNAVAILABLE"
  | "ERROR";

export interface ActionError {
  code: ActionErrorCode;
  message: string;
  status: number;
  fieldErrors?: Record<string, string[]>;
}

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ActionError };

export class ActionFailure extends Error {
  readonly code: ActionErrorCode;
  readonly status: number;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(error: ActionError) {
    super(error.message);
    this.name = "ActionFailure";
    this.code = error.code;
    this.status = error.status;
    this.fieldErrors = error.fieldErrors;
  }
}

/** Unwraps an action result, throwing `ActionFailure` for client-side flows. */
export function unwrapResult<T>(result: ActionResult<T>): T {
  if (result.ok) {
    return result.data;
  }

  throw new ActionFailure(result.error);
}
