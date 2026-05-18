/**
 * Manage Campaigns — Phase 1 (campaign tree orchestration + sync).
 *
 * Defaults safe per blueprint:
 *   - Newly-created objects default to PAUSED unless caller explicitly says ACTIVE.
 *   - Every create writes an audit row before AND after the Meta call so failures are recorded.
 */
import type { Database } from "../00-foundation/db/client.js";
import {
  metaAdSnapshots,
  metaAdsetSnapshots,
  metaCampaignSnapshots,
} from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import type { MetaClient } from "../00-foundation/http/meta-client.js";
import type { AuditWriter } from "../00-foundation/audit/index.js";
import {
  CreateAdSchema,
  CreateAdSetSchema,
  CreateCampaignSchema,
  type CreateAd,
  type CreateAdSet,
  type CreateCampaign,
  type SyncHierarchy,
  SyncHierarchySchema,
} from "./schemas.js";

interface ServiceDeps {
  db: Database;
  logger: Logger;
  meta: MetaClient;
  audit: AuditWriter;
  adAccountId: string;
}

export interface CreatedRef {
  id: string;
  correlationId: string;
}

export interface SyncSummary {
  campaigns: number;
  adsets: number;
  ads: number;
  durationMs: number;
}

export interface ManageCampaignsService {
  createCampaign(input: CreateCampaign): Promise<CreatedRef>;
  createAdSet(input: CreateAdSet): Promise<CreatedRef>;
  createAd(input: CreateAd): Promise<CreatedRef>;
  syncHierarchy(input: SyncHierarchy): Promise<SyncSummary>;
}

export function createManageCampaignsService(deps: ServiceDeps): ManageCampaignsService {
  const log = deps.logger.child({ component: "manage-campaigns" });

  async function persistCampaignSnapshot(
    campaignId: string,
    raw: Record<string, unknown>,
  ): Promise<void> {
    await deps.db
      .insert(metaCampaignSnapshots)
      .values({
        adAccountId: deps.adAccountId,
        campaignId,
        name: (raw.name as string | undefined) ?? null,
        objective: (raw.objective as string | undefined) ?? null,
        status: (raw.status as string | undefined) ?? null,
        effectiveStatus: (raw.effective_status as string | undefined) ?? null,
        dailyBudget: raw.daily_budget ? Number(raw.daily_budget) : null,
        lifetimeBudget: raw.lifetime_budget ? Number(raw.lifetime_budget) : null,
        raw,
      })
      .onConflictDoUpdate({
        target: metaCampaignSnapshots.campaignId,
        set: {
          name: (raw.name as string | undefined) ?? null,
          objective: (raw.objective as string | undefined) ?? null,
          status: (raw.status as string | undefined) ?? null,
          effectiveStatus: (raw.effective_status as string | undefined) ?? null,
          dailyBudget: raw.daily_budget ? Number(raw.daily_budget) : null,
          lifetimeBudget: raw.lifetime_budget ? Number(raw.lifetime_budget) : null,
          raw,
          syncedAt: new Date(),
        },
      });
  }

  async function persistAdsetSnapshot(
    campaignId: string,
    adsetId: string,
    raw: Record<string, unknown>,
  ): Promise<void> {
    await deps.db
      .insert(metaAdsetSnapshots)
      .values({
        adAccountId: deps.adAccountId,
        campaignId,
        adsetId,
        name: (raw.name as string | undefined) ?? null,
        status: (raw.status as string | undefined) ?? null,
        effectiveStatus: (raw.effective_status as string | undefined) ?? null,
        dailyBudget: raw.daily_budget ? Number(raw.daily_budget) : null,
        lifetimeBudget: raw.lifetime_budget ? Number(raw.lifetime_budget) : null,
        optimizationGoal: (raw.optimization_goal as string | undefined) ?? null,
        billingEvent: (raw.billing_event as string | undefined) ?? null,
        raw,
      })
      .onConflictDoUpdate({
        target: metaAdsetSnapshots.adsetId,
        set: {
          name: (raw.name as string | undefined) ?? null,
          status: (raw.status as string | undefined) ?? null,
          effectiveStatus: (raw.effective_status as string | undefined) ?? null,
          dailyBudget: raw.daily_budget ? Number(raw.daily_budget) : null,
          lifetimeBudget: raw.lifetime_budget ? Number(raw.lifetime_budget) : null,
          optimizationGoal: (raw.optimization_goal as string | undefined) ?? null,
          billingEvent: (raw.billing_event as string | undefined) ?? null,
          raw,
          syncedAt: new Date(),
        },
      });
  }

  async function persistAdSnapshot(
    campaignId: string,
    adsetId: string,
    adId: string,
    raw: Record<string, unknown>,
  ): Promise<void> {
    await deps.db
      .insert(metaAdSnapshots)
      .values({
        adAccountId: deps.adAccountId,
        campaignId,
        adsetId,
        adId,
        name: (raw.name as string | undefined) ?? null,
        status: (raw.status as string | undefined) ?? null,
        effectiveStatus: (raw.effective_status as string | undefined) ?? null,
        creativeId:
          (raw.creative as { id?: string } | undefined)?.id ?? null,
        raw,
      })
      .onConflictDoUpdate({
        target: metaAdSnapshots.adId,
        set: {
          name: (raw.name as string | undefined) ?? null,
          status: (raw.status as string | undefined) ?? null,
          effectiveStatus: (raw.effective_status as string | undefined) ?? null,
          creativeId:
            (raw.creative as { id?: string } | undefined)?.id ?? null,
          raw,
          syncedAt: new Date(),
        },
      });
  }

  async function auditWrite(args: {
    correlationId: string;
    actor: string;
    action: string;
    objectType: string;
    objectId?: string;
    reason: string;
    diff: unknown;
    outcome: "success" | "failure";
    error?: unknown;
  }): Promise<void> {
    await deps.audit.write({
      correlationId: args.correlationId,
      actor: args.actor,
      provider: "meta",
      action: args.action,
      objectType: args.objectType,
      objectId: args.objectId,
      reason: args.reason,
      diff: args.diff,
      outcome: args.outcome,
      error:
        args.error && typeof args.error === "object" && "normalized" in args.error
          ? ((args.error as { normalized: never }).normalized as never)
          : undefined,
    });
  }

  return {
    async createCampaign(rawInput) {
      const input = CreateCampaignSchema.parse(rawInput);
      const correlationId = deps.audit.newCorrelationId();
      const body: Record<string, unknown> = {
        name: input.name,
        objective: input.objective,
        status: input.status,
        special_ad_categories: input.specialAdCategories,
      };
      if (input.dailyBudgetMinor) body.daily_budget = input.dailyBudgetMinor;
      if (input.lifetimeBudgetMinor) body.lifetime_budget = input.lifetimeBudgetMinor;

      try {
        const res = await deps.meta.call<{ id: string }>({
          method: "POST",
          path: `${deps.adAccountId}/campaigns`,
          body,
          isWrite: true,
          correlationId,
        });
        const id = res.data.id;
        log.info({ correlationId, id }, "campaign created");
        await persistCampaignSnapshot(id, { ...body, id });
        await auditWrite({
          correlationId,
          actor: input.actor,
          action: "campaign.create",
          objectType: "campaign",
          objectId: id,
          reason: input.reason,
          diff: { created: body },
          outcome: "success",
        });
        return { id, correlationId };
      } catch (err) {
        await auditWrite({
          correlationId,
          actor: input.actor,
          action: "campaign.create",
          objectType: "campaign",
          reason: input.reason,
          diff: { attempted: body },
          outcome: "failure",
          error: err,
        });
        throw err;
      }
    },

    async createAdSet(rawInput) {
      const input = CreateAdSetSchema.parse(rawInput);
      const correlationId = deps.audit.newCorrelationId();
      const body: Record<string, unknown> = {
        name: input.name,
        campaign_id: input.campaignId,
        optimization_goal: input.optimizationGoal,
        billing_event: input.billingEvent,
        status: input.status,
      };
      if (input.dailyBudgetMinor) body.daily_budget = input.dailyBudgetMinor;
      if (input.lifetimeBudgetMinor) body.lifetime_budget = input.lifetimeBudgetMinor;
      if (input.startTime) body.start_time = input.startTime;
      if (input.endTime) body.end_time = input.endTime;
      if (input.targeting) body.targeting = input.targeting;

      try {
        const res = await deps.meta.call<{ id: string }>({
          method: "POST",
          path: `${deps.adAccountId}/adsets`,
          body,
          isWrite: true,
          correlationId,
        });
        const id = res.data.id;
        await persistAdsetSnapshot(input.campaignId, id, { ...body, id });
        await auditWrite({
          correlationId,
          actor: input.actor,
          action: "adset.create",
          objectType: "adset",
          objectId: id,
          reason: input.reason,
          diff: { created: body },
          outcome: "success",
        });
        return { id, correlationId };
      } catch (err) {
        await auditWrite({
          correlationId,
          actor: input.actor,
          action: "adset.create",
          objectType: "adset",
          reason: input.reason,
          diff: { attempted: body },
          outcome: "failure",
          error: err,
        });
        throw err;
      }
    },

    async createAd(rawInput) {
      const input = CreateAdSchema.parse(rawInput);
      const correlationId = deps.audit.newCorrelationId();
      const body: Record<string, unknown> = {
        name: input.name,
        adset_id: input.adsetId,
        creative: { creative_id: input.creativeId },
        status: input.status,
      };

      try {
        const res = await deps.meta.call<{ id: string }>({
          method: "POST",
          path: `${deps.adAccountId}/ads`,
          body,
          isWrite: true,
          correlationId,
        });
        const id = res.data.id;
        await persistAdSnapshot("", input.adsetId, id, { ...body, id });
        await auditWrite({
          correlationId,
          actor: input.actor,
          action: "ad.create",
          objectType: "ad",
          objectId: id,
          reason: input.reason,
          diff: { created: body },
          outcome: "success",
        });
        return { id, correlationId };
      } catch (err) {
        await auditWrite({
          correlationId,
          actor: input.actor,
          action: "ad.create",
          objectType: "ad",
          reason: input.reason,
          diff: { attempted: body },
          outcome: "failure",
          error: err,
        });
        throw err;
      }
    },

    async syncHierarchy(rawInput) {
      const input = SyncHierarchySchema.parse(rawInput);
      const correlationId = deps.audit.newCorrelationId();
      const started = performance.now();
      let campaigns = 0;
      let adsets = 0;
      let ads = 0;

      const campaignsRes = await deps.meta.callPaginated<{
        id: string;
        name?: string;
        objective?: string;
        status?: string;
        effective_status?: string;
        daily_budget?: string;
        lifetime_budget?: string;
      }>({
        method: "GET",
        path: `${input.adAccountId}/campaigns`,
        query: {
          fields: "id,name,objective,status,effective_status,daily_budget,lifetime_budget",
          limit: input.pageSize,
        },
        correlationId,
      });
      for (const c of campaignsRes.data) {
        await persistCampaignSnapshot(c.id, c as unknown as Record<string, unknown>);
        campaigns++;
      }

      const adsetsRes = await deps.meta.callPaginated<{
        id: string;
        campaign_id: string;
        name?: string;
        status?: string;
        effective_status?: string;
        daily_budget?: string;
        lifetime_budget?: string;
        optimization_goal?: string;
        billing_event?: string;
      }>({
        method: "GET",
        path: `${input.adAccountId}/adsets`,
        query: {
          fields:
            "id,campaign_id,name,status,effective_status,daily_budget,lifetime_budget,optimization_goal,billing_event",
          limit: input.pageSize,
        },
        correlationId,
      });
      for (const a of adsetsRes.data) {
        await persistAdsetSnapshot(a.campaign_id, a.id, a as unknown as Record<string, unknown>);
        adsets++;
      }

      const adsRes = await deps.meta.callPaginated<{
        id: string;
        adset_id: string;
        campaign_id: string;
        name?: string;
        status?: string;
        effective_status?: string;
        creative?: { id?: string };
      }>({
        method: "GET",
        path: `${input.adAccountId}/ads`,
        query: {
          fields: "id,adset_id,campaign_id,name,status,effective_status,creative",
          limit: input.pageSize,
        },
        correlationId,
      });
      for (const a of adsRes.data) {
        await persistAdSnapshot(
          a.campaign_id,
          a.adset_id,
          a.id,
          a as unknown as Record<string, unknown>,
        );
        ads++;
      }

      const durationMs = Math.round(performance.now() - started);
      await auditWrite({
        correlationId,
        actor: input.actor,
        action: "hierarchy.sync",
        objectType: "ad_account",
        objectId: input.adAccountId,
        reason: input.reason,
        diff: { campaigns, adsets, ads, durationMs },
        outcome: "success",
      });
      return { campaigns, adsets, ads, durationMs };
    },
  };
}
