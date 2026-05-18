/**
 * Dashboard summary aggregator. Read-only — pulls counts from snapshot tables.
 */
import { count, eq, gte, sql } from "drizzle-orm";
import type { Database } from "../00-foundation/db/client.js";
import {
  contentAssets,
  copyVariants,
  kieTasks,
  metaAdSnapshots,
  metaAdsetSnapshots,
  metaCampaignSnapshots,
  metaConnections,
  operationAudits,
  ruleDrafts,
  videoTasks,
} from "../00-foundation/db/schema.js";

export interface DashboardSummary {
  generatedAt: string;
  foundation: {
    metaConnections: { total: number; valid: number; invalid: number };
  };
  campaigns: { campaigns: number; adsets: number; ads: number };
  rules: { drafts: number; active: number };
  assets: { total: number; images: number; videos: number };
  tasks: { kieRunning: number; kieFailed: number; videoRunning: number; videoFailed: number };
  copy: { variants: number };
  audit: { last24h: number; failures24h: number };
}

export interface SummaryDeps {
  db: Database;
}

export async function buildDashboardSummary(deps: SummaryDeps): Promise<DashboardSummary> {
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [conns] = await deps.db
    .select({
      total: count(),
      valid: sql<number>`SUM(CASE WHEN state = 'valid' THEN 1 ELSE 0 END)::int`,
      invalid: sql<number>`SUM(CASE WHEN state = 'invalid' OR state = 'expired' OR state = 'insufficient_permission' OR state = 'insufficient_credit' THEN 1 ELSE 0 END)::int`,
    })
    .from(metaConnections);

  const [campaignsRow] = await deps.db.select({ c: count() }).from(metaCampaignSnapshots);
  const [adsetsRow] = await deps.db.select({ c: count() }).from(metaAdsetSnapshots);
  const [adsRow] = await deps.db.select({ c: count() }).from(metaAdSnapshots);

  const [rulesAll] = await deps.db.select({ c: count() }).from(ruleDrafts);
  const [rulesActive] = await deps.db
    .select({ c: count() })
    .from(ruleDrafts)
    .where(eq(ruleDrafts.state, "active"));

  const [assetsAll] = await deps.db.select({ c: count() }).from(contentAssets);
  const [assetsImg] = await deps.db
    .select({ c: count() })
    .from(contentAssets)
    .where(eq(contentAssets.type, "image"));
  const [assetsVid] = await deps.db
    .select({ c: count() })
    .from(contentAssets)
    .where(eq(contentAssets.type, "video"));

  const [kieRun] = await deps.db
    .select({ c: count() })
    .from(kieTasks)
    .where(eq(kieTasks.state, "running"));
  const [kieFail] = await deps.db
    .select({ c: count() })
    .from(kieTasks)
    .where(eq(kieTasks.state, "failed"));
  const [vidRun] = await deps.db
    .select({ c: count() })
    .from(videoTasks)
    .where(eq(videoTasks.state, "running"));
  const [vidFail] = await deps.db
    .select({ c: count() })
    .from(videoTasks)
    .where(eq(videoTasks.state, "failed"));

  const [copyRow] = await deps.db.select({ c: count() }).from(copyVariants);

  const [audit24h] = await deps.db
    .select({ c: count() })
    .from(operationAudits)
    .where(gte(operationAudits.createdAt, since24h));
  const [auditFail] = await deps.db
    .select({ c: count() })
    .from(operationAudits)
    .where(
      sql`${operationAudits.createdAt} >= ${since24h} AND ${operationAudits.outcome} = 'failure'`,
    );

  return {
    generatedAt: new Date().toISOString(),
    foundation: {
      metaConnections: {
        total: Number(conns?.total ?? 0),
        valid: Number(conns?.valid ?? 0),
        invalid: Number(conns?.invalid ?? 0),
      },
    },
    campaigns: {
      campaigns: Number(campaignsRow?.c ?? 0),
      adsets: Number(adsetsRow?.c ?? 0),
      ads: Number(adsRow?.c ?? 0),
    },
    rules: {
      drafts: Number(rulesAll?.c ?? 0),
      active: Number(rulesActive?.c ?? 0),
    },
    assets: {
      total: Number(assetsAll?.c ?? 0),
      images: Number(assetsImg?.c ?? 0),
      videos: Number(assetsVid?.c ?? 0),
    },
    tasks: {
      kieRunning: Number(kieRun?.c ?? 0),
      kieFailed: Number(kieFail?.c ?? 0),
      videoRunning: Number(vidRun?.c ?? 0),
      videoFailed: Number(vidFail?.c ?? 0),
    },
    copy: { variants: Number(copyRow?.c ?? 0) },
    audit: {
      last24h: Number(audit24h?.c ?? 0),
      failures24h: Number(auditFail?.c ?? 0),
    },
  };
}
