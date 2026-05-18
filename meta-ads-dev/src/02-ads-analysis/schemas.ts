import { z } from "zod";
import { MetaIdSchema, MetaObjectLevelSchema } from "../00-foundation/contracts/index.js";

/** ISO YYYY-MM-DD or "today"/"yesterday"/"last_7d"/etc. */
const DateSpec = z.string().regex(/^[0-9a-zA-Z_\-]+$/);

export const InsightsRangeSchema = z.object({
  since: DateSpec,
  until: DateSpec,
});
export type InsightsRange = z.infer<typeof InsightsRangeSchema>;

export const InsightsQuerySchema = z.object({
  objectId: MetaIdSchema,
  level: MetaObjectLevelSchema,
  range: InsightsRangeSchema,
  /** Optional comparison range; if present, summary will include deltas. */
  compareTo: InsightsRangeSchema.optional(),
  /** Force refresh from Meta even if a snapshot exists for this exact range. */
  refresh: z.boolean().default(false),
  /** When breakdown=true, request day-by-day rows. */
  daily: z.boolean().default(false),
});
export type InsightsQuery = z.infer<typeof InsightsQuerySchema>;

export const InsightRowSchema = z.object({
  objectId: z.string(),
  level: MetaObjectLevelSchema,
  dateStart: z.string(),
  dateStop: z.string(),
  impressions: z.number().int().nonnegative(),
  clicks: z.number().int().nonnegative(),
  reach: z.number().int().nonnegative().optional(),
  spend: z.string(),
  ctr: z.number().nonnegative(),
  cpm: z.number().nonnegative(),
  cpc: z.number().nonnegative(),
  actions: z.array(z.object({ action_type: z.string(), value: z.string() })).optional(),
});
export type InsightRow = z.infer<typeof InsightRowSchema>;

export const InsightsSummarySchema = z.object({
  query: InsightsQuerySchema,
  totals: z.object({
    impressions: z.number().int().nonnegative(),
    clicks: z.number().int().nonnegative(),
    spendNumeric: z.number().nonnegative(),
    spend: z.string(),
    ctr: z.number().nonnegative(),
    cpm: z.number().nonnegative(),
    cpc: z.number().nonnegative(),
  }),
  delta: z
    .object({
      impressionsPct: z.number().nullable(),
      clicksPct: z.number().nullable(),
      spendPct: z.number().nullable(),
      ctrPct: z.number().nullable(),
      cpcPct: z.number().nullable(),
    })
    .optional(),
  recommendations: z.array(
    z.object({
      level: z.enum(["info", "watch", "action"]),
      code: z.string(),
      message: z.string(),
    }),
  ),
});
export type InsightsSummary = z.infer<typeof InsightsSummarySchema>;
