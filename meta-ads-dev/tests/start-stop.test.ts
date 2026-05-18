import { describe, expect, it } from "vitest";
import { ToggleRequestSchema } from "../src/03-start-stop-ads/index.js";

describe("ToggleRequestSchema", () => {
  it("accepts a valid pause request", () => {
    const r = ToggleRequestSchema.parse({
      level: "campaign",
      objectId: "120211234567890",
      desired: "PAUSED",
      reason: "performance below threshold",
    });
    expect(r.level).toBe("campaign");
    expect(r.desired).toBe("PAUSED");
    expect(r.actor).toBe("operator:unknown");
  });

  it("rejects an invalid object id format", () => {
    const result = ToggleRequestSchema.safeParse({
      level: "ad",
      objectId: "not-a-meta-id$$",
      desired: "ACTIVE",
      reason: "test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid desired status", () => {
    const result = ToggleRequestSchema.safeParse({
      level: "ad",
      objectId: "120211234567890",
      desired: "ARCHIVED",
      reason: "test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects level outside campaign/adset/ad", () => {
    const result = ToggleRequestSchema.safeParse({
      level: "account",
      objectId: "120211234567890",
      desired: "ACTIVE",
      reason: "test",
    });
    expect(result.success).toBe(false);
  });
});
