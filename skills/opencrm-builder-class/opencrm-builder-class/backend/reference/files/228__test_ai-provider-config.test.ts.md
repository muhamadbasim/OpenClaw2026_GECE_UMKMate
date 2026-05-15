# Backend Source Reference - test/ai-provider-config.test.ts

Original source path: `apps/backend/test/ai-provider-config.test.ts`
Line count: 117
SHA-256: `ae07256c9326f5e64625d942f329877007c4d5e0e1ff819f7946c829b6d08524`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````ts
import { beforeEach, describe, expect, it, vi } from "bun:test";

type PlatformSettingRow = {
  key: string;
  value: string;
};

const state = {
  rows: [] as PlatformSettingRow[],
  upserts: [] as Array<{ where?: { key?: string }; update?: { value?: string } }>,
  transactions: 0,
  cacheWrites: 0,
  cacheInvalidations: 0,
};

vi.mock("../src/lib/prisma", () => ({
  default: {
    platform_settings: {
      findMany: vi.fn(async () => state.rows),
      upsert: vi.fn(async (payload: any) => {
        state.upserts.push(payload || {});
        return payload;
      }),
    },
    $transaction: vi.fn(async (ops: unknown[]) => {
      state.transactions += 1;
      return ops;
    }),
  },
}));

vi.mock("../src/lib/redis", () => ({
  default: {
    get: vi.fn(async () => null),
    set: vi.fn(async () => {
      state.cacheWrites += 1;
      return "OK";
    }),
    del: vi.fn(async () => {
      state.cacheInvalidations += 1;
      return 1;
    }),
  },
}));

vi.mock("../src/modules/business-webhooks/dispatch-service", () => ({
  BusinessWebhookDispatchService: {},
}));

vi.mock("../src/modules/flow/runtime-service", () => ({
  FlowRuntimeService: {},
}));

const { AIService } = await import("../src/modules/ai/service");

function providerConfig(baseUrl: string, modelName = "gpt-4o-mini") {
  return JSON.stringify({
    base_url: baseUrl,
    model_name: modelName,
  });
}

describe("AIService provider configuration", () => {
  beforeEach(() => {
    state.rows = [];
    state.upserts = [];
    state.transactions = 0;
    state.cacheWrites = 0;
    state.cacheInvalidations = 0;
  });

  it("auto-selects sumopod as active embedding provider when configured", async () => {
    state.rows = [
      { key: "ai.provider.active", value: "growthcircle" },
      {
        key: "ai.provider.config.growthcircle",
        value: providerConfig("https://ai.growthcircle.id/v1", "gpt-5.4"),
      },
      {
        key: "ai.provider.config.sumopod",
        value: providerConfig("https://api.sumopod.ai/v1", "gpt-4o-mini"),
      },
    ];

    const payload = await AIService.getProviderConfigurations();
    expect(payload.active_provider).toBe("growthcircle");
    expect(payload.active_embedding_provider).toBe("sumopod");
  });

  it("falls back to active provider when sumopod is not configured", async () => {
    state.rows = [
      { key: "ai.provider.active", value: "azure" },
      {
        key: "ai.provider.config.azure",
        value: providerConfig("https://contoso.openai.azure.com", "gpt-4o"),
      },
    ];

    const payload = await AIService.getProviderConfigurations();
    expect(payload.active_provider).toBe("azure");
    expect(payload.active_embedding_provider).toBe("azure");
  });

  it("persists explicit active embedding provider updates", async () => {
    const selected = await AIService.setActiveEmbeddingProvider("azure");
    expect(selected).toBe("azure");
    expect(
      state.upserts.some(
        (entry) =>
          entry.where?.key === "ai.provider.embedding.active" &&
          entry.update?.value === "azure",
      ),
    ).toBe(true);
    expect(state.cacheInvalidations).toBeGreaterThan(0);
  });
});

````
