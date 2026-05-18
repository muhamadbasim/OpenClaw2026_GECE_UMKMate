/**
 * Budget Control — Phase 4 (budget mutation engine).
 *
 * Per blueprint §Delivery phases #4 and PRD §6E:
 *   - Detect whether budget lives on campaign or ad set
 *   - Increase / decrease budget safely (bounded delta)
 *   - Persist the reason for every change
 *
 * Safety rails (deliberately conservative — operator can override `force=true`):
 *   - Reject zero or negative target values.
 *   - Reject changes that would more than triple or shrink to less than a third
 *     of the current budget in one step (typical fat-finger guard).
 *   - Reject the change if the snapshot is older than 24h (stale data).
 */
import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "../00-foundation/db/client.js";
import {
  metaAdsetSnapshots,
  metaCampaignSnapshots,
} from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import type { MetaClient } from "../00-foundation/http/meta-client.js";
import type { AuditWriter } from "../00-foundation/audit/index.js";

export const BudgetTypeSchema = z.enum(["daily_budget", "lifetime_budget"]);
export type BudgetType = z.infer<typeof BudgetTypeSchema>;

/**
 * Where does this object's budget live? CBO campaigns own the budget at the
 * campaign level; non-CBO campaigns push budget down to ad sets.
 */
export const BudgetLocationSchema = z.enum(["campaign", "adset"]);
export type BudgetLocation = z.infer<typeof BudgetLocationSchema>;

export const BudgetChangeRequestSchema = z.object({
  campaignId: z.string().min(1),
  /** Required only when budget lives on the ad set (non-CBO). */
  adsetId: z.string().min(1).optional(),
  /** Target value in minor currency units (Meta convention). */
  newBudgetMinor: z.number().int().positive(),
  budgetType: BudgetTypeSchema.default("daily_budget"),
  reason: z.string().min(3).max(500),
  actor: z.string().min(1).default("operator:unknown"),
  /** Set to bypass the bounded-delta and stale-snapshot guards. */
  force: z.boolean().default(false),
});
export type BudgetChangeRequest = z.infer<typeof BudgetChangeRequestSchema>;

export interface BudgetChangeResult {
  location: BudgetLocation;
  objectId: string;
  before: number | null;
  after: number;
  deltaPct: number | null;
  correlationId: string;
}

const STALE_SNAPSHOT_MS = 24 * 60 * 60 * 1000;

interface ServiceDeps {
  db: Database;
  logger: Logger;
  meta: MetaClient;
  audit: AuditWriter;
}

export interface BudgetControlService {
  detectLocation(campaignId: string): Promise<{ location: BudgetLocation; current: number | null; syncedAt: Date | null }>;
  change(req: BudgetChangeRequest): Promise<BudgetChangeResult>;
}

export function createBudgetControlService(deps: ServiceDeps): BudgetControlService {
  const log = deps.logger.child({ component: "budget-control" });

  return {
    async detectLocation(campaignId) {
      const [campaign] = await deps.db
        .select({
          daily: metaCampaignSnapshots.dailyBudget,
          lifetime: metaCampaignSnapshots.lifetimeBudget,
          syncedAt: metaCampaignSnapshots.syncedAt,
        })
        .from(metaCampaignSnapshots)
        .where(eq(metaCampaignSnapshots.campaignId, campaignId))
        .limit(1);
      if (campaign && (campaign.daily ?? 0) + (campaign.lifetime ?? 0) > 0) {
        return {
          location: "campaign",
          current: campaign.daily ?? campaign.lifetime ?? null,
          syncedAt: campaign.syncedAt,
        };
      }
      // Otherwise budget lives on ad sets — caller should pass adsetId.
      return { location: "adset", current: null, syncedAt: campaign?.syncedAt ?? null };
    },

    async change(reqRaw) {
      const req = BudgetChangeRequestSchema.parse(reqRaw);
      const correlationId = deps.audit.newCorrelationId();

      const detected = await this.detectLocation(req.campaignId);
      const location: BudgetLocation = detected.location;

      let objectId: string;
      let before: number | null = null;
      let syncedAt: Date | null = null;

      if (location === "campaign") {
        objectId = req.campaignId;
        before = detected.current;
        syncedAt = detected.syncedAt;
      } else {
        if (!req.adsetId) {
          throw new Error("adsetId is required when budget lives on the ad set");
        }
        objectId = req.adsetId;
        const [adset] = await deps.db
          .select({
            daily: metaAdsetSnapshots.dailyBudget,
            lifetime: metaAdsetSnapshots.lifetimeBudget,
            syncedAt: metaAdsetSnapshots.syncedAt,
          })
          .from(metaAdsetSnapshots)
          .where(eq(metaAdsetSnapshots.adsetId, req.adsetId))
          .limit(1);
        before = req.budgetType === "daily_budget" ? (adset?.daily ?? null) : (adset?.lifetime ?? null);
        syncedAt = adset?.syncedAt ?? null;
      }

      // Safety rails (skipped if force=true).
      if (!req.force) {
        if (syncedAt && Date.now() - syncedAt.getTime() > STALE_SNAPSHOT_MS) {
          throw new Error(
            `Snapshot is stale (synced ${syncedAt.toISOString()}). Re-sync before changing budget or pass force=true.`,
          );
        }
        if (before && before > 0) {
          const ratio = req.newBudgetMinor / before;
          if (ratio > 3 || ratio < 1 / 3) {
            throw new Error(
              `Refusing to change budget by ${(ratio * 100).toFixed(0)}% in one step. Pass force=true to override.`,
            );
          }
        }
      }

      log.info(
        { correlationId, location, objectId, before, after: req.newBudgetMinor, force: req.force },
        "budget change requested",
      );

      try {
        await deps.meta.call({
          method: "POST",
          path: objectId,
          body: { [req.budgetType]: req.newBudgetMinor },
          isWrite: true,
          correlationId,
        });
      } catch (err) {
        await deps.audit.write({
          correlationId,
          actor: req.actor,
          provider: "meta",
          action: `${location}.budget_change`,
          objectType: location,
          objectId,
          reason: req.reason,
          diff: { budgetType: req.budgetType, from: before, to: req.newBudgetMinor },
          outcome: "failure",
          error: err && typeof err === "object" && "normalized" in err
            ? (err as { normalized: never }).normalized
            : undefined,
        });
        throw err;
      }

      // Patch local snapshot.
      const now = new Date();
      const patch =
        req.budgetType === "daily_budget"
          ? { dailyBudget: req.newBudgetMinor }
          : { lifetimeBudget: req.newBudgetMinor };
      if (location === "campaign") {
        await deps.db
          .update(metaCampaignSnapshots)
          .set({ ...patch, syncedAt: now })
          .where(eq(metaCampaignSnapshots.campaignId, objectId));
      } else {
        await deps.db
          .update(metaAdsetSnapshots)
          .set({ ...patch, syncedAt: now })
          .where(eq(metaAdsetSnapshots.adsetId, objectId));
      }

      const deltaPct =
        before && before > 0
          ? Number((((req.newBudgetMinor - before) / before) * 100).toFixed(2))
          : null;

      await deps.audit.write({
        correlationId,
        actor: req.actor,
        provider: "meta",
        action: `${location}.budget_change`,
        objectType: location,
        objectId,
        reason: req.reason,
        diff: { budgetType: req.budgetType, from: before, to: req.newBudgetMinor, deltaPct },
        outcome: "success",
      });

      return {
        location,
        objectId,
        before,
        after: req.newBudgetMinor,
        deltaPct,
        correlationId,
      };
    },
  };
}
