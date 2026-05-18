/**
 * Pure functions converting rule specs into human-readable Indonesian sentences.
 * Used by the dashboard "rule logic terbaca" feature (PRD §6H).
 */
import type { RuleCondition, RuleEvaluationSpec, RuleExecutionSpec } from "./schemas.js";

const METRIC_LABEL: Record<RuleCondition["metric"], string> = {
  spend: "spend",
  impressions: "impressions",
  clicks: "clicks",
  ctr: "CTR (%)",
  cpc: "CPC",
  cpm: "CPM",
  reach: "reach",
};

const OP_LABEL: Record<RuleCondition["operator"], string> = {
  gt: ">",
  gte: ">=",
  lt: "<",
  lte: "<=",
  eq: "=",
};

const WINDOW_LABEL: Record<RuleCondition["window"], string> = {
  last_1d: "1 hari terakhir",
  last_3d: "3 hari terakhir",
  last_7d: "7 hari terakhir",
  last_14d: "14 hari terakhir",
  last_30d: "30 hari terakhir",
  lifetime: "lifetime",
};

const ACTION_LABEL: Record<RuleExecutionSpec["action"], string> = {
  pause_ad: "pause ad",
  pause_adset: "pause ad set",
  pause_campaign: "pause campaign",
  notify: "kirim notifikasi",
  increase_budget: "naikkan budget",
  decrease_budget: "turunkan budget",
};

export function describeCondition(c: RuleCondition): string {
  return `${METRIC_LABEL[c.metric]} ${OP_LABEL[c.operator]} ${c.value} (${WINDOW_LABEL[c.window]})`;
}

export function describeEvaluation(spec: RuleEvaluationSpec): string {
  const joiner = spec.combinator === "and" ? " DAN " : " ATAU ";
  return spec.conditions.map(describeCondition).join(joiner);
}

export function describeExecution(spec: RuleExecutionSpec): string {
  const base = ACTION_LABEL[spec.action];
  if (spec.action === "increase_budget" || spec.action === "decrease_budget") {
    const pct = spec.budgetDeltaPct ?? 0;
    return `${base} sebesar ${pct}%`;
  }
  return base;
}

export function describeRule(input: {
  name: string;
  evaluationSpec: RuleEvaluationSpec;
  executionSpec: RuleExecutionSpec;
}): string {
  return `Rule "${input.name}": JIKA ${describeEvaluation(input.evaluationSpec)} MAKA ${describeExecution(input.executionSpec)}.`;
}
