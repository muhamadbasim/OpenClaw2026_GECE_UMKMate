import { afterEach, describe, expect, it } from "vitest";
import {
  hasKieCredentials,
  hasMetaCredentials,
  loadConfig,
  resetConfigForTests,
} from "../src/00-foundation/config/index.js";

afterEach(() => resetConfigForTests());

const baseEnv = {
  DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/meta_ads_dev",
};

describe("loadConfig", () => {
  it("applies sensible defaults", () => {
    const cfg = loadConfig({ ...baseEnv } as NodeJS.ProcessEnv);
    expect(cfg.API_PORT).toBe(3020);
    expect(cfg.NODE_ENV).toBe("development");
    expect(cfg.LOG_LEVEL).toBe("info");
    expect(cfg.WORKER_CONCURRENCY).toBe(2);
  });

  it("rejects missing DATABASE_URL", () => {
    expect(() => loadConfig({} as NodeJS.ProcessEnv)).toThrow(/DATABASE_URL/);
  });

  it("coerces numeric port from string env", () => {
    const cfg = loadConfig({ ...baseEnv, API_PORT: "4040" } as NodeJS.ProcessEnv);
    expect(cfg.API_PORT).toBe(4040);
  });

  it("rejects invalid LOG_LEVEL", () => {
    expect(() =>
      loadConfig({ ...baseEnv, LOG_LEVEL: "bogus" } as NodeJS.ProcessEnv),
    ).toThrow(/LOG_LEVEL/);
  });
});

describe("credential presence helpers", () => {
  it("hasMetaCredentials is true only when all four env vars filled", () => {
    const cfg = loadConfig({
      ...baseEnv,
      META_APP_ID: "1",
      META_APP_SECRET: "s",
      META_ACCESS_TOKEN: "t",
      META_AD_ACCOUNT_ID: "act_123",
    } as NodeJS.ProcessEnv);
    expect(hasMetaCredentials(cfg)).toBe(true);
  });

  it("hasMetaCredentials is false on partial config", () => {
    const cfg = loadConfig({ ...baseEnv, META_APP_ID: "1" } as NodeJS.ProcessEnv);
    expect(hasMetaCredentials(cfg)).toBe(false);
  });

  it("hasKieCredentials reflects KIE_API_KEY", () => {
    const empty = loadConfig({ ...baseEnv } as NodeJS.ProcessEnv);
    expect(hasKieCredentials(empty)).toBe(false);
    resetConfigForTests();
    const filled = loadConfig({ ...baseEnv, KIE_API_KEY: "k" } as NodeJS.ProcessEnv);
    expect(hasKieCredentials(filled)).toBe(true);
  });
});
