import { describe, expect, it } from "vitest";
import {
  mapMetaError,
  mapKieError,
  shouldHaltWrites,
  STOP_KINDS,
} from "../src/00-foundation/errors/index.js";

describe("mapMetaError", () => {
  it("classifies code 190 as auth_invalid", () => {
    const err = mapMetaError(401, {
      error: { code: 190, message: "Invalid OAuth access token", fbtrace_id: "abc" },
    });
    expect(err.kind).toBe("auth_invalid");
    expect(err.fbtraceId).toBe("abc");
    expect(err.retryable).toBe(false);
  });

  it("classifies code 190 with subcode 463 as auth_expired", () => {
    const err = mapMetaError(401, {
      error: { code: 190, error_subcode: 463, message: "Session expired" },
    });
    expect(err.kind).toBe("auth_expired");
  });

  it("classifies code 200 as permission_denied", () => {
    const err = mapMetaError(403, { error: { code: 200, message: "Permissions error" } });
    expect(err.kind).toBe("permission_denied");
  });

  it("classifies http 429 as rate_limited and retryable", () => {
    const err = mapMetaError(429, { error: { message: "rate limit" } });
    expect(err.kind).toBe("rate_limited");
    expect(err.retryable).toBe(true);
  });

  it("classifies http 5xx as transient and retryable", () => {
    const err = mapMetaError(503, { error: { message: "service unavailable" } });
    expect(err.kind).toBe("transient");
    expect(err.retryable).toBe(true);
  });

  it("preserves fbtrace_id, type, code, subcode for diagnostics", () => {
    const err = mapMetaError(400, {
      error: {
        code: 100,
        error_subcode: 33,
        type: "OAuthException",
        message: "Invalid parameter",
        fbtrace_id: "xyz123",
      },
    });
    expect(err.code).toBe(100);
    expect(err.subcode).toBe(33);
    expect(err.type).toBe("OAuthException");
    expect(err.fbtraceId).toBe("xyz123");
  });
});

describe("mapKieError", () => {
  it("classifies http 401 as auth_invalid", () => {
    const err = mapKieError(401, { code: 401, msg: "invalid api key" });
    expect(err.kind).toBe("auth_invalid");
  });

  it("classifies credit-related messages as credit_exhausted", () => {
    const err = mapKieError(402, { code: 402, msg: "Insufficient credit balance" });
    expect(err.kind).toBe("credit_exhausted");
  });

  it("classifies http 429 as rate_limited and retryable", () => {
    const err = mapKieError(429, { code: 429, msg: "too many requests" });
    expect(err.kind).toBe("rate_limited");
    expect(err.retryable).toBe(true);
  });
});

describe("shouldHaltWrites", () => {
  it("halts on auth/permission/credit failures", () => {
    for (const kind of STOP_KINDS) {
      expect(
        shouldHaltWrites({ provider: "meta", kind, message: "x", retryable: false }),
      ).toBe(true);
    }
  });

  it("does not halt on transient failures", () => {
    expect(
      shouldHaltWrites({ provider: "meta", kind: "transient", message: "x", retryable: true }),
    ).toBe(false);
    expect(
      shouldHaltWrites({ provider: "meta", kind: "rate_limited", message: "x", retryable: true }),
    ).toBe(false);
  });
});
