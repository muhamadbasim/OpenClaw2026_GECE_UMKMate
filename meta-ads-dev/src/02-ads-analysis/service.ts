/**
 * AdsAnalysisService — orchestrates: snapshot lookup → optional Meta fetch → upsert → summary.
 */
import { and, eq } from "drizzle-orm";
import type { Database } from "../00-foundation/db/client.js";
import { metaInsightSnapshots } from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import type { MetaClient } from "../00-foundation/http/meta-client.js";
import {
  type InsightRow,
  InsightRowSchema,
  type InsightsQuery,
  type InsightsSummary,
} from "./schemas.js";
import { buildSummary } from "./summary.js";

interface RawMetaInsight {
  date_start: string;
  date_stop: string;
  impressions?: string;
  clicks?: string;
  reach?: string;
  spend?: string;
  ctr?: string;
  cpm?: string;
  cpc?: string;
  actions?: { action_type: string; value: string }[];
}

function parseInt0(v: string | undefined): number {
  const n = v ? Number.parseInt(v, 10) : 0;
  return Number.isFinite(n) ? n : 0;
}

function normalizeRow(level: InsightsQuery["level"], objectId: string, raw: RawMetaInsight): InsightRow {
  const impressions = parseInt0(raw.impressions);
  const clicks = parseInt0(raw.clicks);
  const spend = raw.spend ?? "0";
  const spendNum = Number.parseFloat(spend);
  const ctr = raw.ctr ? Number.parseFloat(raw.ctr) : 0;
  const cpm = raw.cpm ? Number.parseFloat(raw.cpm) : 0;
  const cpc = raw.cpc ? Number.parseFloat(raw.cpc) : clicks > 0 ? spendNum / clicks : 0;
  return InsightRowSchema.parse({
    objectId,
    level,
    dateStart: raw.date_start,
    dateStop: raw.date_stop,
    impressions,
    clicks,
    reach: raw.reach ? parseInt0(raw.reach) : undefined,
    spend,
    ctr: Number.isFinite(ctr) ? ctr : 0,
    cpm: Number.isFinite(cpm) ? cpm : 0,
    cpc: Number.isFinite(cpc) ? cpc : 0,
    actions: raw.actions,
  });
}

export interface AdsAnalysisDeps {
  db: Database;
  logger: Logger;
  meta: MetaClient;
}

export interface AdsAnalysisService {
  fetchInsights(query: InsightsQuery): Promise<{ rows: InsightRow[]; cached: boolean }>;
  summarize(query: InsightsQuery): Promise<InsightsSummary>;
}

export function createAdsAnalysisService(deps: AdsAnalysisDeps): AdsAnalysisService {
  const log = deps.logger.child({ component: "ads-analysis" });

  async function snapshotLookup(query: InsightsQuery): Promise<InsightRow[]> {
    const rows = await deps.db
      .select()
      .from(metaInsightSnapshots)
      .where(
        and(
          eq(metaInsightSnapshots.objectId, query.objectId),
          eq(metaInsightSnapshots.objectLevel, query.level),
          eq(metaInsightSnapshots.dateStart, query.range.since),
          eq(metaInsightSnapshots.dateStop, query.range.until),
        ),
      )
      .limit(1);
    if (rows.length === 0) return [];
    const row = rows[0]!;
    const spendStr = row.spend ?? "0";
    const impressions = row.impressions ?? 0;
    const clicks = row.clicks ?? 0;
    return [
      InsightRowSchema.parse({
        objectId: row.objectId,
        level: row.objectLevel as InsightsQuery["level"],
        dateStart: row.dateStart,
        dateStop: row.dateStop,
        impressions,
        clicks,
        reach: row.reach ?? undefined,
        spend: spendStr,
        ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(4)) : 0,
        cpm: impressions > 0 ? Number(((Number.parseFloat(spendStr) / impressions) * 1000).toFixed(4)) : 0,
        cpc: clicks > 0 ? Number((Number.parseFloat(spendStr) / clicks).toFixed(4)) : 0,
        actions: (row.actions as { action_type: string; value: string }[] | null) ?? undefined,
      }),
    ];
  }

  async function persistSnapshot(query: InsightsQuery, row: InsightRow): Promise<void> {
    await deps.db
      .insert(metaInsightSnapshots)
      .values({
        objectId: row.objectId,
        objectLevel: row.level,
        dateStart: row.dateStart,
        dateStop: row.dateStop,
        impressions: row.impressions,
        clicks: row.clicks,
        spend: row.spend,
        reach: row.reach,
        actions: row.actions as unknown as Record<string, unknown> | undefined,
        raw: row as unknown as Record<string, unknown>,
      })
      .onConflictDoUpdate({
        target: [
          metaInsightSnapshots.objectId,
          metaInsightSnapshots.objectLevel,
          metaInsightSnapshots.dateStart,
          metaInsightSnapshots.dateStop,
        ],
        set: {
          impressions: row.impressions,
          clicks: row.clicks,
          spend: row.spend,
          reach: row.reach,
          actions: row.actions as unknown as Record<string, unknown> | undefined,
          syncedAt: new Date(),
        },
      });
    void query; // suppress unused-var for linters; query is captured in the audit chain elsewhere
  }

  async function fetchFromMeta(query: InsightsQuery): Promise<InsightRow[]> {
    log.info(
      { objectId: query.objectId, level: query.level, range: query.range },
      "fetching insights from Meta",
    );
    const res = await deps.meta.callPaginated<RawMetaInsight>({
      method: "GET",
      path: `${query.objectId}/insights`,
      query: {
        time_range: JSON.stringify(query.range),
        level: query.level,
        fields: "impressions,clicks,spend,reach,ctr,cpm,cpc,actions",
      },
    });
    return res.data.map((r) => normalizeRow(query.level, query.objectId, r));
  }

  return {
    async fetchInsights(query) {
      if (!query.refresh) {
        const cached = await snapshotLookup(query);
        if (cached.length > 0) return { rows: cached, cached: true };
      }
      const fresh = await fetchFromMeta(query);
      for (const row of fresh) await persistSnapshot(query, row);
      return { rows: fresh, cached: false };
    },

    async summarize(query) {
      const main = await this.fetchInsights(query);
      let compareRows: InsightRow[] | undefined;
      if (query.compareTo) {
        const compareQuery = { ...query, range: query.compareTo, compareTo: undefined };
        const compare = await this.fetchInsights(compareQuery);
        compareRows = compare.rows;
      }
      return buildSummary(query, main.rows, compareRows);
    },
  };
}
