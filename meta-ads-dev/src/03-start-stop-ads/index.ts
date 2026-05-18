/**
 * Start/Stop Ads — Phase 3 (delivery state actions).
 *
 * Per blueprint §Delivery phases #3 and PRD §6D:
 *   - Pause/unpause campaign, ad set, or ad
 *   - Show parent-child blockers when delivery isn't actually possible
 *
 * All mutations:
 *   - Guarded by auth manager (CredentialHaltError on bad token).
 *   - Audited to operation_audits with reason + before/after diff.
 *   - Update local snapshot tables to keep dashboard reads fresh.
 */
import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "../00-foundation/db/client.js";
import {
  metaAdSnapshots,
  metaAdsetSnapshots,
  metaCampaignSnapshots,
} from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import type { MetaClient } from "../00-foundation/http/meta-client.js";
import type { AuditWriter } from "../00-foundation/audit/index.js";
import { MetaIdSchema, MetaObjectLevelSchema } from "../00-foundation/contracts/index.js";

export const DeliveryStatusSchema = z.enum(["ACTIVE", "PAUSED"]);
export type DeliveryStatus = z.infer<typeof DeliveryStatusSchema>;

export const ToggleRequestSchema = z.object({
  level: MetaObjectLevelSchema,
  objectId: MetaIdSchema,
  desired: DeliveryStatusSchema,
  reason: z.string().min(3).max(500),
  actor: z.string().min(1).default("operator:unknown"),
});
export type ToggleRequest = z.infer<typeof ToggleRequestSchema>;

export interface ToggleResult {
  level: ToggleRequest["level"];
  objectId: string;
  before: DeliveryStatus | string | null;
  after: DeliveryStatus;
  blockers: string[];
  correlationId: string;
}

interface ServiceDeps {
  db: Database;
  logger: Logger;
  meta: MetaClient;
  audit: AuditWriter;
}

export interface StartStopService {
  toggle(req: ToggleRequest): Promise<ToggleResult>;
}

export function createStartStopService(deps: ServiceDeps): StartStopService {
  const log = deps.logger.child({ component: "start-stop" });

  async function readCurrentStatus(req: ToggleRequest): Promise<{
    snapshotStatus: string | null;
    parentEffectiveStatus?: string | null;
  }> {
    if (req.level === "campaign") {
      const [row] = await deps.db
        .select({ status: metaCampaignSnapshots.status })
        .from(metaCampaignSnapshots)
        .where(eq(metaCampaignSnapshots.campaignId, req.objectId))
        .limit(1);
      return { snapshotStatus: row?.status ?? null };
    }
    if (req.level === "adset") {
      const [row] = await deps.db
        .select({
          status: metaAdsetSnapshots.status,
          campaignId: metaAdsetSnapshots.campaignId,
        })
        .from(metaAdsetSnapshots)
        .where(eq(metaAdsetSnapshots.adsetId, req.objectId))
        .limit(1);
      let parent: string | null = null;
      if (row?.campaignId) {
        const [c] = await deps.db
          .select({ effective: metaCampaignSnapshots.effectiveStatus })
          .from(metaCampaignSnapshots)
          .where(eq(metaCampaignSnapshots.campaignId, row.campaignId))
          .limit(1);
        parent = c?.effective ?? null;
      }
      return { snapshotStatus: row?.status ?? null, parentEffectiveStatus: parent };
    }
    // ad
    const [row] = await deps.db
      .select({ status: metaAdSnapshots.status, adsetId: metaAdSnapshots.adsetId })
      .from(metaAdSnapshots)
      .where(eq(metaAdSnapshots.adId, req.objectId))
      .limit(1);
    let parent: string | null = null;
    if (row?.adsetId) {
      const [a] = await deps.db
        .select({ effective: metaAdsetSnapshots.effectiveStatus })
        .from(metaAdsetSnapshots)
        .where(eq(metaAdsetSnapshots.adsetId, row.adsetId))
        .limit(1);
      parent = a?.effective ?? null;
    }
    return { snapshotStatus: row?.status ?? null, parentEffectiveStatus: parent };
  }

  function detectBlockers(req: ToggleRequest, parent: string | null | undefined): string[] {
    if (req.desired !== "ACTIVE") return [];
    const blockers: string[] = [];
    // Parent must be deliverable for child to actually serve.
    if (parent && parent !== "ACTIVE" && parent !== "PENDING_REVIEW" && parent !== "IN_PROCESS") {
      blockers.push(`parent_${parent.toLowerCase()}`);
    }
    return blockers;
  }

  async function patchLocalSnapshot(req: ToggleRequest): Promise<void> {
    const now = new Date();
    if (req.level === "campaign") {
      await deps.db
        .update(metaCampaignSnapshots)
        .set({ status: req.desired, syncedAt: now })
        .where(eq(metaCampaignSnapshots.campaignId, req.objectId));
    } else if (req.level === "adset") {
      await deps.db
        .update(metaAdsetSnapshots)
        .set({ status: req.desired, syncedAt: now })
        .where(eq(metaAdsetSnapshots.adsetId, req.objectId));
    } else {
      await deps.db
        .update(metaAdSnapshots)
        .set({ status: req.desired, syncedAt: now })
        .where(eq(metaAdSnapshots.adId, req.objectId));
    }
  }

  return {
    async toggle(reqRaw) {
      const req = ToggleRequestSchema.parse(reqRaw);
      const correlationId = deps.audit.newCorrelationId();
      const { snapshotStatus, parentEffectiveStatus } = await readCurrentStatus(req);
      const blockers = detectBlockers(req, parentEffectiveStatus);

      log.info(
        { correlationId, level: req.level, objectId: req.objectId, desired: req.desired, blockers },
        "toggle requested",
      );

      try {
        await deps.meta.call({
          method: "POST",
          path: req.objectId,
          body: { status: req.desired },
          isWrite: true,
          correlationId,
        });
      } catch (err) {
        await deps.audit.write({
          correlationId,
          actor: req.actor,
          provider: "meta",
          action: `${req.level}.${req.desired === "ACTIVE" ? "resume" : "pause"}`,
          objectType: req.level,
          objectId: req.objectId,
          reason: req.reason,
          diff: { from: snapshotStatus, to: req.desired },
          outcome: "failure",
          error: err && typeof err === "object" && "normalized" in err
            ? (err as { normalized: never }).normalized
            : undefined,
          metadata: { blockers },
        });
        throw err;
      }

      await patchLocalSnapshot(req);

      await deps.audit.write({
        correlationId,
        actor: req.actor,
        provider: "meta",
        action: `${req.level}.${req.desired === "ACTIVE" ? "resume" : "pause"}`,
        objectType: req.level,
        objectId: req.objectId,
        reason: req.reason,
        diff: { from: snapshotStatus, to: req.desired },
        outcome: blockers.length > 0 ? "partial" : "success",
        metadata: { blockers, parentEffectiveStatus },
      });

      return {
        level: req.level,
        objectId: req.objectId,
        before: snapshotStatus,
        after: req.desired,
        blockers,
        correlationId,
      };
    },
  };
}
