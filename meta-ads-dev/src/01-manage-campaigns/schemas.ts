import { z } from "zod";
import { MetaIdSchema } from "../00-foundation/contracts/index.js";

/** Subset of Meta objectives we use for the helper UI. Meta accepts more. */
export const CampaignObjectiveSchema = z.enum([
  "OUTCOME_AWARENESS",
  "OUTCOME_TRAFFIC",
  "OUTCOME_ENGAGEMENT",
  "OUTCOME_LEADS",
  "OUTCOME_APP_PROMOTION",
  "OUTCOME_SALES",
]);
export type CampaignObjective = z.infer<typeof CampaignObjectiveSchema>;

export const StatusSchema = z.enum(["ACTIVE", "PAUSED"]);

export const CreateCampaignSchema = z.object({
  name: z.string().min(3).max(120),
  objective: CampaignObjectiveSchema,
  /** Daily budget in minor units (e.g. cents/rupiah). */
  dailyBudgetMinor: z.number().int().positive().optional(),
  lifetimeBudgetMinor: z.number().int().positive().optional(),
  /** Default PAUSED — safe-by-default per blueprint §Manage Campaigns. */
  status: StatusSchema.default("PAUSED"),
  specialAdCategories: z.array(z.string()).default([]),
  reason: z.string().min(3).max(500),
  actor: z.string().default("operator:unknown"),
});
export type CreateCampaign = z.infer<typeof CreateCampaignSchema>;

export const CreateAdSetSchema = z.object({
  campaignId: MetaIdSchema,
  name: z.string().min(3).max(120),
  dailyBudgetMinor: z.number().int().positive().optional(),
  lifetimeBudgetMinor: z.number().int().positive().optional(),
  optimizationGoal: z.string().default("LINK_CLICKS"),
  billingEvent: z.string().default("IMPRESSIONS"),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  targeting: z.record(z.unknown()).optional(),
  status: StatusSchema.default("PAUSED"),
  reason: z.string().min(3).max(500),
  actor: z.string().default("operator:unknown"),
});
export type CreateAdSet = z.infer<typeof CreateAdSetSchema>;

export const CreateAdSchema = z.object({
  adsetId: MetaIdSchema,
  name: z.string().min(3).max(120),
  creativeId: MetaIdSchema,
  status: StatusSchema.default("PAUSED"),
  reason: z.string().min(3).max(500),
  actor: z.string().default("operator:unknown"),
});
export type CreateAd = z.infer<typeof CreateAdSchema>;

export const SyncHierarchySchema = z.object({
  adAccountId: z.string().min(1),
  /** Limit per object type per page (Meta default ~25). */
  pageSize: z.number().int().min(1).max(200).default(50),
  reason: z.string().min(3).max(500).default("manual sync"),
  actor: z.string().default("operator:unknown"),
});
export type SyncHierarchy = z.infer<typeof SyncHierarchySchema>;
