/**
 * Fastify API entrypoint — full feature set.
 *
 * Wires every implemented phase into routes:
 *   - Foundation:  GET /, GET /health, GET /api/v1/monitoring/summary
 *   - Phase 1:     POST /api/v1/{campaigns, adsets, ads, campaigns/sync}
 *   - Phase 2:     POST /api/v1/insights/{summary, rows}
 *   - Phase 3:     POST /api/v1/delivery/toggle
 *   - Phase 4:     GET/POST /api/v1/budget/*
 *   - Phase 5:     POST /api/v1/kie/*  (requires KIE_API_KEY)
 *   - Phase 6:     POST/GET /api/v1/copy/*
 *   - Phase 7:     CRUD /api/v1/rules
 *   - Phase 8:     POST/GET /api/v1/video/*  (stub provider by default)
 *   - Phase 9:     GET /dashboard, /dashboard/*
 */
import Fastify from "fastify";
import sensible from "@fastify/sensible";
import { buildFoundation, type FoundationContext } from "../00-foundation/index.js";
import { CredentialHaltError } from "../00-foundation/auth/index.js";
import { ProviderError } from "../00-foundation/errors/index.js";

import { createAdsAnalysisService } from "../02-ads-analysis/index.js";
import { createStartStopService } from "../03-start-stop-ads/index.js";
import { createBudgetControlService } from "../04-budget-control/index.js";
import { createManageCampaignsService } from "../01-manage-campaigns/index.js";
import { createKieImageService } from "../05-kie-image-generator/index.js";
import { createCopywritingService } from "../06-copywriting-lab/index.js";
import { createRulesService } from "../07-rules-management/index.js";
import { createStubProvider, createVideoService } from "../08-video-generator/index.js";

import { registerInsightRoutes } from "./routes/insights.js";
import { registerStartStopRoutes } from "./routes/start-stop.js";
import { registerBudgetRoutes } from "./routes/budget.js";
import { registerCampaignRoutes } from "./routes/campaigns.js";
import { registerKieRoutes } from "./routes/kie.js";
import { registerCopyRoutes } from "./routes/copy.js";
import { registerRuleRoutes } from "./routes/rules.js";
import { registerVideoRoutes } from "./routes/video.js";
import { registerDashboardRoutes } from "./routes/dashboard.js";

const PKG_VERSION = "0.1.0";

export async function buildApp(foundation?: FoundationContext) {
  const f = foundation ?? buildFoundation("meta-ads-api");
  const { config, logger, db, audit, meta, kie } = f;

  const app = Fastify({
    loggerInstance: logger,
    disableRequestLogging: false,
    trustProxy: true,
    bodyLimit: 1_048_576,
  });

  await app.register(sensible);
  app.decorate("foundation", f);

  app.get("/", async () => ({
    name: "meta-ads-dev",
    version: PKG_VERSION,
    status: "ok",
    docs: "see ../blueprintadvancemarketing/extracted/blueprint.md",
  }));

  app.get("/health", async () => {
    let dbCheck: "ok" | "fail" = "ok";
    try {
      await db.execute("SELECT 1" as unknown as never);
    } catch (err) {
      logger.error({ err }, "health: db check failed");
      dbCheck = "fail";
    }
    return {
      status: dbCheck === "ok" ? "ok" : "degraded",
      uptimeSec: Math.floor(process.uptime()),
      version: PKG_VERSION,
      checks: { db: dbCheck, queue: "skipped" as const },
      capabilities: {
        meta: meta !== null,
        kie: kie !== null,
      },
    };
  });

  // Cast — Fastify with custom loggerInstance returns a generic that doesn't
  // structurally match the default FastifyInstance our route helpers expect,
  // even though the runtime API is identical.
  const a = app as unknown as import("fastify").FastifyInstance;

  // ─── Phase 6 + 7 + 8: no Meta dependency, always available ───────────────
  const rules = createRulesService({ db, logger, audit });
  const copy = createCopywritingService({ db, logger });
  const videoProvider = createStubProvider();
  const video = createVideoService({ db, logger, audit, provider: videoProvider });

  registerRuleRoutes(a, rules);
  registerCopyRoutes(a, copy);
  registerVideoRoutes(a, video);
  registerDashboardRoutes(a, {
    db,
    rules,
    config,
    metaConfigured: meta !== null,
  });

  // ─── Phase 5: requires KIE credentials ────────────────────────────────────
  if (kie) {
    const kieService = createKieImageService({
      db,
      logger,
      audit,
      kie,
      defaultCallbackUrl: config.KIE_CALLBACK_BASE_URL
        ? `${config.KIE_CALLBACK_BASE_URL}/api/v1/kie/callback`
        : "",
    });
    registerKieRoutes(a, kieService);
  } else {
    a.all("/api/v1/kie/*", async (_req, reply) =>
      reply.code(503).send({
        error: "kie_credentials_missing",
        message: "Set KIE_API_KEY in env to enable image generation routes.",
      }),
    );
  }

  // ─── Phase 1 + 2 + 3 + 4: requires Meta credentials ──────────────────────
  if (meta) {
    const adsAnalysis = createAdsAnalysisService({ db, logger, meta });
    const startStop = createStartStopService({ db, logger, meta, audit });
    const budgetControl = createBudgetControlService({ db, logger, meta, audit });
    const manageCampaigns = createManageCampaignsService({
      db,
      logger,
      meta,
      audit,
      adAccountId: config.META_AD_ACCOUNT_ID,
    });
    registerInsightRoutes(a, adsAnalysis);
    registerStartStopRoutes(a, startStop);
    registerBudgetRoutes(a, budgetControl);
    registerCampaignRoutes(a, manageCampaigns);
  } else {
    const guard = async (
      _req: import("fastify").FastifyRequest,
      reply: import("fastify").FastifyReply,
    ) =>
      reply.code(503).send({
        error: "credentials_missing",
        message:
          "Meta credentials are not configured. The owner must set META_APP_ID/SECRET/ACCESS_TOKEN/AD_ACCOUNT_ID and restart the API.",
      });
    a.all("/api/v1/insights/*", guard);
    a.all("/api/v1/delivery/*", guard);
    a.all("/api/v1/budget/*", guard);
    a.all("/api/v1/campaigns", guard);
    a.all("/api/v1/campaigns/*", guard);
    a.all("/api/v1/adsets", guard);
    a.all("/api/v1/ads", guard);
  }

  app.setErrorHandler((err: unknown, _req, reply) => {
    if (err instanceof CredentialHaltError) {
      logger.warn({ provider: err.provider, state: err.state }, "auth halt surfaced to client");
      return reply.code(409).send({
        error: "credential_halt",
        provider: err.provider,
        state: err.state,
        message: err.message,
        action: "owner_must_provide_credentials",
      });
    }
    if (err instanceof ProviderError) {
      logger.error({ err: err.normalized }, "provider error surfaced to client");
      return reply.code(err.normalized.httpStatus ?? 502).send({
        error: "provider_error",
        ...err.normalized,
      });
    }
    logger.error({ err }, "unhandled error");
    const e = err as { statusCode?: number; message?: string };
    return reply.code(e.statusCode ?? 500).send({
      error: "internal_error",
      message: e.message ?? "unknown error",
    });
  });

  return { app, config };
}

export async function start(): Promise<void> {
  const { app, config } = await buildApp();
  try {
    await app.listen({ host: "0.0.0.0", port: config.API_PORT });
    app.log.info({ port: config.API_PORT }, "Meta Ads Dev API listening");
  } catch (err) {
    app.log.error({ err }, "API failed to start");
    process.exit(1);
  }

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, "shutting down");
    await app.close();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  void start();
}
