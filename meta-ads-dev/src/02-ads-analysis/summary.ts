/**
 * Pure functions for summarizing insight rows and generating recommendations.
 * Kept side-effect-free so they're trivial to unit test.
 */
import type { InsightRow, InsightsSummary } from "./schemas.js";

export interface Totals {
  impressions: number;
  clicks: number;
  spendNumeric: number;
}

export function aggregateRows(rows: InsightRow[]): Totals {
  let impressions = 0;
  let clicks = 0;
  let spendNumeric = 0;
  for (const r of rows) {
    impressions += r.impressions;
    clicks += r.clicks;
    const n = Number.parseFloat(r.spend);
    if (Number.isFinite(n)) spendNumeric += n;
  }
  return { impressions, clicks, spendNumeric };
}

export function ratePer(numerator: number, denominator: number, scale: number): number {
  if (denominator <= 0) return 0;
  return Number(((numerator / denominator) * scale).toFixed(4));
}

export function pctDelta(current: number, prior: number): number | null {
  if (prior === 0) return current === 0 ? 0 : null;
  return Number((((current - prior) / prior) * 100).toFixed(2));
}

export interface Recommendation {
  level: "info" | "watch" | "action";
  code: string;
  message: string;
}

/**
 * Lightweight rules to flag obvious patterns. Threshold-based, deliberately
 * simple — full rule engine lives in module 07-rules-management.
 */
export function recommend(totals: Totals & { ctr: number; cpc: number; cpm: number }): Recommendation[] {
  const recs: Recommendation[] = [];

  if (totals.impressions < 1000 && totals.spendNumeric < 1) {
    recs.push({
      level: "info",
      code: "low_volume",
      message: "Volume terlalu kecil untuk menarik kesimpulan. Tunggu data lebih banyak.",
    });
    return recs;
  }

  if (totals.ctr < 0.5) {
    recs.push({
      level: "watch",
      code: "low_ctr",
      message: `CTR ${totals.ctr.toFixed(2)}% di bawah 0.5%. Tinjau creative & targeting.`,
    });
  } else if (totals.ctr > 3) {
    recs.push({
      level: "info",
      code: "strong_ctr",
      message: `CTR ${totals.ctr.toFixed(2)}% kuat. Pertimbangkan scale-up budget.`,
    });
  }

  if (totals.spendNumeric > 0 && totals.clicks === 0) {
    recs.push({
      level: "action",
      code: "no_clicks_with_spend",
      message: "Spend keluar tapi 0 klik. Cek creative + audience asap.",
    });
  }

  if (totals.cpc > 0 && totals.cpc > 50000) {
    recs.push({
      level: "watch",
      code: "high_cpc",
      message: `CPC ${totals.cpc.toFixed(0)} tinggi. Audit relevance & bidding.`,
    });
  }

  if (recs.length === 0) {
    recs.push({
      level: "info",
      code: "stable",
      message: "Metrics dalam rentang wajar. Lanjut monitor.",
    });
  }
  return recs;
}

export function buildSummary(
  query: InsightsSummary["query"],
  rows: InsightRow[],
  compareRows?: InsightRow[],
): InsightsSummary {
  const t = aggregateRows(rows);
  const ctr = ratePer(t.clicks, t.impressions, 100);
  const cpm = ratePer(t.spendNumeric, t.impressions, 1000);
  const cpc = t.clicks > 0 ? Number((t.spendNumeric / t.clicks).toFixed(4)) : 0;

  const summary: InsightsSummary = {
    query,
    totals: {
      impressions: t.impressions,
      clicks: t.clicks,
      spendNumeric: Number(t.spendNumeric.toFixed(4)),
      spend: t.spendNumeric.toFixed(4),
      ctr,
      cpm,
      cpc,
    },
    recommendations: recommend({ ...t, ctr, cpm, cpc }),
  };

  if (compareRows) {
    const prior = aggregateRows(compareRows);
    const priorCtr = ratePer(prior.clicks, prior.impressions, 100);
    const priorCpc = prior.clicks > 0 ? prior.spendNumeric / prior.clicks : 0;
    summary.delta = {
      impressionsPct: pctDelta(t.impressions, prior.impressions),
      clicksPct: pctDelta(t.clicks, prior.clicks),
      spendPct: pctDelta(t.spendNumeric, prior.spendNumeric),
      ctrPct: pctDelta(ctr, priorCtr),
      cpcPct: pctDelta(cpc, priorCpc),
    };
  }
  return summary;
}
