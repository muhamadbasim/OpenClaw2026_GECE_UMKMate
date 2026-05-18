/**
 * Meta Marketing API client.
 *
 * Responsibilities:
 *   1. Call Graph API with proper auth.
 *   2. Log every request to `meta_request_logs` (audit trail per blueprint Core Principle #4).
 *   3. Surface Meta errors as ProviderError with full diagnostic context (fbtrace_id, code, etc.)
 *      per blueprint Status 2026-04-09.
 *   4. Coordinate with the auth manager — guard writes, mark connection healthy on success,
 *      record failure to flip credential state.
 *   5. Bounded retry on transient errors only (rate-limited or 5xx). No retry on auth/permission
 *      because those require owner intervention (blueprint §Security/auth rules).
 *
 * Not responsible for: pagination orchestration, snapshot persistence, or business logic.
 * Those belong to module-level services (e.g. ads-analysis).
 */
import { randomUUID } from "node:crypto";
import { request } from "undici";
import type { Database } from "../db/client.js";
import { metaRequestLogs } from "../db/schema.js";
import { type NormalizedError, ProviderError, mapMetaError } from "../errors/index.js";
import type { Logger } from "../logging/index.js";
import type { AuthManager } from "../auth/index.js";

export interface MetaClientOptions {
  apiVersion: string;
  accessToken: string;
  /** Default ad account, e.g. "act_1234567890". */
  adAccountId: string;
  baseUrl?: string;
  /** Total attempts including the first try. Default 3. */
  maxAttempts?: number;
}

export interface MetaRequestInit {
  method?: "GET" | "POST" | "DELETE";
  path: string;
  /** Query params (all GETs, plus extra POST params). */
  query?: Record<string, string | number | boolean | undefined>;
  /** JSON body for POST/DELETE. */
  body?: Record<string, unknown>;
  /** Set to false for read calls so the auth manager doesn't gate them. */
  isWrite?: boolean;
  /** Optional explicit correlation id. Defaults to a fresh UUID. */
  correlationId?: string;
}

export interface MetaResponse<T> {
  data: T;
  correlationId: string;
  httpStatus: number;
  durationMs: number;
}

export interface MetaPaginatedResponse<T> extends MetaResponse<T[]> {
  next?: string;
}

const DEFAULT_BASE_URL = "https://graph.facebook.com";

export interface CreateMetaClientDeps {
  db: Database;
  logger: Logger;
  auth: AuthManager;
}

export interface MetaClient {
  call<T = unknown>(req: MetaRequestInit): Promise<MetaResponse<T>>;
  callPaginated<T = unknown>(req: MetaRequestInit): Promise<MetaPaginatedResponse<T>>;
}

export function createMetaClient(opts: MetaClientOptions, deps: CreateMetaClientDeps): MetaClient {
  const baseUrl = opts.baseUrl ?? DEFAULT_BASE_URL;
  const maxAttempts = opts.maxAttempts ?? 3;
  const log = deps.logger.child({ component: "meta-client" });

  function buildUrl(path: string, query: Record<string, string | number | boolean | undefined> = {}) {
    const cleanPath = path.startsWith("/") ? path.slice(1) : path;
    const url = new URL(`${baseUrl}/${opts.apiVersion}/${cleanPath}`);
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
    return url;
  }

  function summarizeBody(body: unknown): unknown {
    if (!body) return undefined;
    if (typeof body !== "object") return body;
    // Strip access_token if it accidentally leaked into the body.
    const { access_token: _drop, ...rest } = body as Record<string, unknown>;
    return rest;
  }

  function summarizeResponse(payload: unknown): unknown {
    if (!payload || typeof payload !== "object") return payload;
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) {
      return { data_count: obj.data.length, paging: obj.paging, error: obj.error };
    }
    return obj;
  }

  async function logRequest(input: {
    correlationId: string;
    method: string;
    endpoint: string;
    requestBody: unknown;
    responseBody: unknown;
    httpStatus: number;
    durationMs: number;
    error?: NormalizedError;
  }): Promise<void> {
    try {
      await deps.db.insert(metaRequestLogs).values({
        correlationId: input.correlationId,
        method: input.method,
        endpoint: input.endpoint,
        requestSummary: summarizeBody(input.requestBody) as Record<string, unknown> | undefined,
        responseSummary: summarizeResponse(input.responseBody) as Record<string, unknown> | undefined,
        httpStatus: input.httpStatus,
        durationMs: input.durationMs,
        errorCode: typeof input.error?.code === "number" ? input.error.code : undefined,
        errorSubcode: typeof input.error?.subcode === "number" ? input.error.subcode : undefined,
        fbtraceId: input.error?.fbtraceId,
      });
    } catch (err) {
      // Never let audit-log failures break the actual request flow.
      log.warn({ err, correlationId: input.correlationId }, "failed to write meta_request_logs");
    }
  }

  async function callOnce<T>(req: MetaRequestInit, attempt: number): Promise<MetaResponse<T>> {
    const correlationId = req.correlationId ?? randomUUID();
    const method = req.method ?? "GET";
    const url = buildUrl(req.path, req.query);
    const isJsonBody = method !== "GET" && req.body !== undefined;
    const headers: Record<string, string> = {
      authorization: `Bearer ${opts.accessToken}`,
      accept: "application/json",
    };
    if (isJsonBody) headers["content-type"] = "application/json";

    const started = performance.now();
    let httpStatus = 0;
    let bodyText = "";
    let parsed: unknown;

    try {
      const response = await request(url.toString(), {
        method,
        headers,
        body: isJsonBody ? JSON.stringify(req.body) : undefined,
      });
      httpStatus = response.statusCode;
      bodyText = await response.body.text();
      try {
        parsed = bodyText ? JSON.parse(bodyText) : undefined;
      } catch {
        parsed = { raw: bodyText.slice(0, 2000) };
      }
    } catch (err) {
      const durationMs = Math.round(performance.now() - started);
      const wrapped: NormalizedError = {
        provider: "meta",
        kind: "transient",
        message: err instanceof Error ? err.message : "network error",
        retryable: true,
      };
      await logRequest({
        correlationId,
        method,
        endpoint: `${url.pathname}${url.search}`,
        requestBody: req.body,
        responseBody: { network_error: wrapped.message },
        httpStatus: 0,
        durationMs,
        error: wrapped,
      });
      throw new ProviderError(wrapped);
    }

    const durationMs = Math.round(performance.now() - started);

    if (httpStatus < 200 || httpStatus >= 300) {
      const normalized = mapMetaError(httpStatus, parsed);
      await logRequest({
        correlationId,
        method,
        endpoint: `${url.pathname}${url.search}`,
        requestBody: req.body,
        responseBody: parsed,
        httpStatus,
        durationMs,
        error: normalized,
      });
      // Halt-class errors flip credential state so future writes are blocked.
      await deps.auth.recordFailure(opts.adAccountId, normalized);
      // Retry only on retryable + we have attempts left.
      if (normalized.retryable && attempt < maxAttempts) {
        const backoffMs = Math.min(2000 * 2 ** (attempt - 1), 8000);
        log.warn(
          { correlationId, attempt, backoffMs, kind: normalized.kind },
          "Meta call retryable, backing off",
        );
        await new Promise((r) => setTimeout(r, backoffMs));
        return callOnce<T>({ ...req, correlationId }, attempt + 1);
      }
      throw new ProviderError(normalized);
    }

    await logRequest({
      correlationId,
      method,
      endpoint: `${url.pathname}${url.search}`,
      requestBody: req.body,
      responseBody: parsed,
      httpStatus,
      durationMs,
    });

    return {
      data: parsed as T,
      correlationId,
      httpStatus,
      durationMs,
    };
  }

  return {
    async call<T = unknown>(req: MetaRequestInit): Promise<MetaResponse<T>> {
      if (req.isWrite) {
        await deps.auth.guardMeta(opts.adAccountId);
      }
      const result = await callOnce<T>(req, 1);
      if (req.isWrite) {
        await deps.auth.markHealthy(opts.adAccountId);
      }
      return result;
    },

    async callPaginated<T = unknown>(req: MetaRequestInit): Promise<MetaPaginatedResponse<T>> {
      const res = await this.call<{ data: T[]; paging?: { next?: string } }>(req);
      return {
        data: res.data?.data ?? [],
        next: res.data?.paging?.next,
        correlationId: res.correlationId,
        httpStatus: res.httpStatus,
        durationMs: res.durationMs,
      };
    },
  };
}
