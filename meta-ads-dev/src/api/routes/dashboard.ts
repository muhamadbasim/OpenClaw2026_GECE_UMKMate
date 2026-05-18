import { desc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import type { Database } from "../../00-foundation/db/client.js";
import {
  contentAssets,
  metaCampaignSnapshots,
  metaConnections,
  operationAudits,
} from "../../00-foundation/db/schema.js";
import {
  buildDashboardSummary,
  renderAssets,
  renderAudit,
  renderCampaigns,
  renderOverview,
  renderRules,
  renderSettings,
} from "../../09-dashboard-monitoring/index.js";
import type { RulesService } from "../../07-rules-management/index.js";
import type { Config } from "../../00-foundation/config/index.js";

interface DashboardDeps {
  db: Database;
  rules: RulesService;
  config: Config;
  metaConfigured: boolean;
}

export function registerDashboardRoutes(app: FastifyInstance, deps: DashboardDeps): void {
  const send = (reply: import("fastify").FastifyReply, html: string) =>
    reply.type("text/html; charset=utf-8").send(html);

  app.get("/api/v1/monitoring/summary", async () => buildDashboardSummary(deps));

  app.get("/dashboard", async (_req, reply) => {
    const summary = await buildDashboardSummary(deps);
    return send(reply, renderOverview(summary));
  });

  app.get("/dashboard/campaigns", async (_req, reply) => {
    const rows = await deps.db
      .select({
        campaignId: metaCampaignSnapshots.campaignId,
        name: metaCampaignSnapshots.name,
        status: metaCampaignSnapshots.status,
        effectiveStatus: metaCampaignSnapshots.effectiveStatus,
        dailyBudget: metaCampaignSnapshots.dailyBudget,
        lifetimeBudget: metaCampaignSnapshots.lifetimeBudget,
      })
      .from(metaCampaignSnapshots);
    return send(reply, renderCampaigns(rows));
  });

  app.get("/dashboard/rules", async (_req, reply) => {
    const rules = await deps.rules.list();
    return send(
      reply,
      renderRules(
        rules.map((r) => ({
          id: r.id,
          name: r.name,
          state: r.state,
          readable: r.readable,
          version: r.version,
        })),
      ),
    );
  });

  app.get("/dashboard/assets", async (_req, reply) => {
    const rows = await deps.db
      .select({
        id: contentAssets.id,
        type: contentAssets.type,
        sourceUrl: contentAssets.sourceUrl,
        createdAt: contentAssets.createdAt,
        expiresAt: contentAssets.expiresAt,
      })
      .from(contentAssets)
      .orderBy(desc(contentAssets.createdAt))
      .limit(100);
    return send(reply, renderAssets(rows));
  });

  app.get("/dashboard/audit", async (_req, reply) => {
    const rows = await deps.db
      .select({
        id: operationAudits.id,
        actor: operationAudits.actor,
        action: operationAudits.action,
        objectId: operationAudits.objectId,
        outcome: operationAudits.outcome,
        createdAt: operationAudits.createdAt,
        reason: operationAudits.reason,
      })
      .from(operationAudits)
      .orderBy(desc(operationAudits.createdAt))
      .limit(50);
    return send(reply, renderAudit(rows));
  });

  app.get("/dashboard/settings", async (_req, reply) => {
    const [conn] = await deps.db
      .select({ state: metaConnections.state })
      .from(metaConnections)
      .where(eq(metaConnections.adAccountId, deps.config.META_AD_ACCOUNT_ID))
      .limit(1);
    return send(
      reply,
      renderSettings({
        metaConfigured: deps.metaConfigured,
        kieConfigured: Boolean(deps.config.KIE_API_KEY),
        apiVersion: deps.config.META_API_VERSION,
        adAccountId: deps.config.META_AD_ACCOUNT_ID,
        metaConnectionState: conn?.state ?? "unknown",
      }),
    );
  });
}
