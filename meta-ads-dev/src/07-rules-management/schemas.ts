import { z } from "zod";

/** A single condition in the rule's evaluation tree. */
export const RuleConditionSchema = z.object({
  metric: z.enum(["spend", "impressions", "clicks", "ctr", "cpc", "cpm", "reach"]),
  operator: z.enum(["gt", "gte", "lt", "lte", "eq"]),
  value: z.number(),
  /** Time window the metric is evaluated over. */
  window: z.enum(["last_1d", "last_3d", "last_7d", "last_14d", "last_30d", "lifetime"]).default("last_7d"),
});
export type RuleCondition = z.infer<typeof RuleConditionSchema>;

/** Combine conditions with AND/OR. Single-level for now to keep readability simple. */
export const RuleEvaluationSpecSchema = z.object({
  combinator: z.enum(["and", "or"]).default("and"),
  conditions: z.array(RuleConditionSchema).min(1),
});
export type RuleEvaluationSpec = z.infer<typeof RuleEvaluationSpecSchema>;

export const RuleExecutionSpecSchema = z.object({
  action: z.enum(["pause_ad", "pause_adset", "pause_campaign", "notify", "increase_budget", "decrease_budget"]),
  /** Required for budget actions: percentage delta, e.g. 20 for +20%. */
  budgetDeltaPct: z.number().int().optional(),
  /** Optional human note attached to the action. */
  note: z.string().max(500).optional(),
});
export type RuleExecutionSpec = z.infer<typeof RuleExecutionSpecSchema>;

export const RuleStateSchema = z.enum(["draft", "active", "paused", "archived"]);
export type RuleState = z.infer<typeof RuleStateSchema>;

export const CreateRuleSchema = z.object({
  name: z.string().min(3).max(120),
  description: z.string().max(500).optional(),
  evaluationSpec: RuleEvaluationSpecSchema,
  executionSpec: RuleExecutionSpecSchema,
  createdBy: z.string().default("operator:unknown"),
});
export type CreateRule = z.infer<typeof CreateRuleSchema>;

export const UpdateRuleSchema = CreateRuleSchema.partial().extend({
  id: z.number().int().positive(),
});
export type UpdateRule = z.infer<typeof UpdateRuleSchema>;

export const RuleStateChangeSchema = z.object({
  id: z.number().int().positive(),
  state: RuleStateSchema,
  reason: z.string().min(3).max(500),
  actor: z.string().default("operator:unknown"),
});
export type RuleStateChange = z.infer<typeof RuleStateChangeSchema>;
