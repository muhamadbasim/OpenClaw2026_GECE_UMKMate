import { describe, expect, it } from "vitest";
import {
  aggregateRows,
  buildSummary,
  pctDelta,
  ratePer,
  recommend,
} from "../src/02-ads-analysis/summary.js";
import type { InsightRow, InsightsQuery } from "../src/02-ads-analysis/schemas.js";

const baseQuery: InsightsQuery = {
  objectId: "120211234567890",
  level: "campaign",
  range: { since: "2026-01-01", until: "2026-01-07" },
  refresh: false,
  daily: false,
};

function row(overrides: Partial<InsightRow>): InsightRow {
  return {
    objectId: "120211234567890",
    level: "campaign",
    dateStart: "2026-01-01",
    dateStop: "2026-01-07",
    impressions: 0,
    clicks: 0,
    spend: "0",
    ctr: 0,
    cpm: 0,
    cpc: 0,
    ...overrides,
  };
}

describe("aggregateRows", () => {
  it("sums numeric fields and parses spend", () => {
    const total = aggregateRows([
      row({ impressions: 100, clicks: 10, spend: "1.50" }),
      row({ impressions: 200, clicks: 20, spend: "3.25" }),
    ]);
    expect(total.impressions).toBe(300);
    expect(total.clicks).toBe(30);
    expect(total.spendNumeric).toBeCloseTo(4.75, 2);
  });

  it("ignores invalid spend strings", () => {
    const total = aggregateRows([row({ impressions: 10, spend: "not_a_number" })]);
    expect(total.spendNumeric).toBe(0);
  });
});

describe("ratePer / pctDelta", () => {
  it("ratePer returns 0 on zero denominator", () => {
    expect(ratePer(10, 0, 100)).toBe(0);
  });
  it("pctDelta returns null when prior=0 and current>0 (undefined growth)", () => {
    expect(pctDelta(10, 0)).toBeNull();
  });
  it("pctDelta returns 0 when both sides are 0", () => {
    expect(pctDelta(0, 0)).toBe(0);
  });
  it("pctDelta computes negative growth", () => {
    expect(pctDelta(50, 100)).toBe(-50);
  });
});

describe("recommend", () => {
  it("flags low_volume on tiny samples and stops there", () => {
    const recs = recommend({ impressions: 50, clicks: 1, spendNumeric: 0.1, ctr: 2, cpc: 0.1, cpm: 0.5 });
    expect(recs).toHaveLength(1);
    expect(recs[0]?.code).toBe("low_volume");
  });

  it("flags no_clicks_with_spend as action level", () => {
    const recs = recommend({ impressions: 5000, clicks: 0, spendNumeric: 50, ctr: 0, cpc: 0, cpm: 10 });
    const codes = recs.map((r) => r.code);
    expect(codes).toContain("no_clicks_with_spend");
    expect(recs.find((r) => r.code === "no_clicks_with_spend")?.level).toBe("action");
  });

  it("returns stable when nothing notable", () => {
    const recs = recommend({
      impressions: 50_000,
      clicks: 750,
      spendNumeric: 100,
      ctr: 1.5,
      cpc: 0.13,
      cpm: 2,
    });
    expect(recs.map((r) => r.code)).toContain("stable");
  });
});

describe("buildSummary", () => {
  it("computes ctr/cpm/cpc and includes deltas when compareTo present", () => {
    const main = [row({ impressions: 10000, clicks: 200, spend: "20.00" })];
    const prior = [row({ impressions: 5000, clicks: 50, spend: "12.50" })];
    const summary = buildSummary(baseQuery, main, prior);
    expect(summary.totals.ctr).toBeCloseTo(2, 2);
    expect(summary.totals.cpc).toBeCloseTo(0.1, 2);
    expect(summary.totals.cpm).toBeCloseTo(2, 2);
    expect(summary.delta).toBeDefined();
    expect(summary.delta?.impressionsPct).toBe(100);
    expect(summary.delta?.clicksPct).toBe(300);
  });

  it("omits delta when compareTo is missing", () => {
    const summary = buildSummary(baseQuery, [row({ impressions: 1000, clicks: 30, spend: "5.00" })]);
    expect(summary.delta).toBeUndefined();
  });
});
