/**
 * Error mapper — normalizes Meta and KIE provider errors into a typed shape
 * so the rest of the system doesn't have to care which provider failed.
 *
 * Ref: blueprint Status 2026-04-09 — surface fbtrace_id, code, subcode, type
 * for fast OAuth diagnosis.
 */

export type ProviderName = "meta" | "kie" | "internal";

export interface NormalizedError {
  provider: ProviderName;
  /** High-level category used by the auth manager and audit writer. */
  kind:
    | "auth_invalid"
    | "auth_expired"
    | "permission_denied"
    | "credit_exhausted"
    | "rate_limited"
    | "transient"
    | "validation"
    | "not_found"
    | "unknown";
  message: string;
  httpStatus?: number;
  /** Provider-native code (e.g. Meta error code 190 = invalid token). */
  code?: number | string;
  subcode?: number | string;
  type?: string;
  fbtraceId?: string;
  retryable: boolean;
  raw?: unknown;
}

export class ProviderError extends Error {
  readonly normalized: NormalizedError;
  constructor(normalized: NormalizedError) {
    super(`[${normalized.provider}] ${normalized.kind}: ${normalized.message}`);
    this.name = "ProviderError";
    this.normalized = normalized;
  }
}

interface MetaErrorPayload {
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
    fbtrace_id?: string;
    error_user_msg?: string;
  };
}

/**
 * Normalize a Meta Marketing API error response.
 * Meta returns errors as `{ error: { code, type, message, error_subcode, fbtrace_id } }`.
 */
export function mapMetaError(httpStatus: number, body: unknown): NormalizedError {
  const payload = (body ?? {}) as MetaErrorPayload;
  const err = payload.error ?? {};
  const code = err.code;
  const subcode = err.error_subcode;

  let kind: NormalizedError["kind"] = "unknown";
  let retryable = false;

  // https://developers.facebook.com/docs/marketing-api/error-reference/
  if (code === 190) {
    kind = subcode === 463 ? "auth_expired" : "auth_invalid";
  } else if (code === 200 || code === 10) {
    kind = "permission_denied";
  } else if (code === 4 || code === 17 || code === 32 || code === 613 || httpStatus === 429) {
    kind = "rate_limited";
    retryable = true;
  } else if (code === 1 || code === 2) {
    kind = "transient";
    retryable = true;
  } else if (code === 100) {
    kind = "validation";
  } else if (httpStatus === 404) {
    kind = "not_found";
  } else if (httpStatus >= 500) {
    kind = "transient";
    retryable = true;
  }

  return {
    provider: "meta",
    kind,
    message: err.error_user_msg ?? err.message ?? `Meta API error ${httpStatus}`,
    httpStatus,
    code,
    subcode,
    type: err.type,
    fbtraceId: err.fbtrace_id,
    retryable,
    raw: body,
  };
}

interface KieErrorPayload {
  code?: number | string;
  msg?: string;
  message?: string;
  data?: unknown;
}

/**
 * Normalize a KIE.ai error. KIE conventions per docs.kie.ai:
 * `{ code, msg, data }` with non-zero code = error.
 */
export function mapKieError(httpStatus: number, body: unknown): NormalizedError {
  const payload = (body ?? {}) as KieErrorPayload;
  const code = payload.code;
  const message = payload.msg ?? payload.message ?? `KIE API error ${httpStatus}`;

  let kind: NormalizedError["kind"] = "unknown";
  let retryable = false;

  if (httpStatus === 401 || code === 401 || code === "401") {
    kind = "auth_invalid";
  } else if (httpStatus === 402 || /credit|balance|quota/i.test(message)) {
    kind = "credit_exhausted";
  } else if (httpStatus === 403) {
    kind = "permission_denied";
  } else if (httpStatus === 429) {
    kind = "rate_limited";
    retryable = true;
  } else if (httpStatus === 404) {
    kind = "not_found";
  } else if (httpStatus >= 500) {
    kind = "transient";
    retryable = true;
  } else if (httpStatus >= 400) {
    kind = "validation";
  }

  return {
    provider: "kie",
    kind,
    message,
    httpStatus,
    code,
    retryable,
    raw: body,
  };
}

/** Error categories that must trigger stop-and-ask-owner per blueprint §Security/auth rules. */
export const STOP_KINDS: ReadonlySet<NormalizedError["kind"]> = new Set([
  "auth_invalid",
  "auth_expired",
  "permission_denied",
  "credit_exhausted",
]);

export function shouldHaltWrites(err: NormalizedError): boolean {
  return STOP_KINDS.has(err.kind);
}
