/**
 * KIE.ai HTTP client. Same shape as Meta client: log + error map + retry.
 * Auth manager binding is lighter — KIE failures only halt KIE writes, not Meta.
 */
import { request } from "undici";
import type { Logger } from "../logging/index.js";
import { type NormalizedError, ProviderError, mapKieError } from "../errors/index.js";

export interface KieClientOptions {
  apiKey: string;
  baseUrl?: string;
  maxAttempts?: number;
}

export interface KieRequestInit {
  method?: "GET" | "POST" | "DELETE";
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: Record<string, unknown>;
}

export interface KieResponse<T> {
  data: T;
  httpStatus: number;
  durationMs: number;
}

export interface KieClient {
  call<T = unknown>(req: KieRequestInit): Promise<KieResponse<T>>;
}

export function createKieClient(opts: KieClientOptions, logger: Logger): KieClient {
  const baseUrl = opts.baseUrl ?? "https://api.kie.ai";
  const maxAttempts = opts.maxAttempts ?? 3;
  const log = logger.child({ component: "kie-client" });

  function buildUrl(path: string, query: Record<string, string | number | boolean | undefined> = {}) {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${baseUrl}${cleanPath}`);
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
    return url;
  }

  async function callOnce<T>(req: KieRequestInit, attempt: number): Promise<KieResponse<T>> {
    const method = req.method ?? "GET";
    const url = buildUrl(req.path, req.query);
    const started = performance.now();
    let httpStatus = 0;
    let parsed: unknown;

    try {
      const response = await request(url.toString(), {
        method,
        headers: {
          authorization: `Bearer ${opts.apiKey}`,
          "content-type": "application/json",
          accept: "application/json",
        },
        body: req.body ? JSON.stringify(req.body) : undefined,
      });
      httpStatus = response.statusCode;
      const text = await response.body.text();
      try {
        parsed = text ? JSON.parse(text) : undefined;
      } catch {
        parsed = { raw: text.slice(0, 2000) };
      }
    } catch (err) {
      const wrapped: NormalizedError = {
        provider: "kie",
        kind: "transient",
        message: err instanceof Error ? err.message : "network error",
        retryable: true,
      };
      throw new ProviderError(wrapped);
    }

    const durationMs = Math.round(performance.now() - started);

    if (httpStatus < 200 || httpStatus >= 300) {
      const normalized = mapKieError(httpStatus, parsed);
      if (normalized.retryable && attempt < maxAttempts) {
        const backoffMs = Math.min(2000 * 2 ** (attempt - 1), 8000);
        log.warn({ attempt, backoffMs, kind: normalized.kind }, "KIE call retryable, backing off");
        await new Promise((r) => setTimeout(r, backoffMs));
        return callOnce<T>(req, attempt + 1);
      }
      throw new ProviderError(normalized);
    }

    return { data: parsed as T, httpStatus, durationMs };
  }

  return {
    async call<T = unknown>(req: KieRequestInit): Promise<KieResponse<T>> {
      return callOnce<T>(req, 1);
    },
  };
}
