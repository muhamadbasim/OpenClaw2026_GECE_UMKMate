import type { FastifyInstance } from "fastify";
import {
  InsightsQuerySchema,
  type AdsAnalysisService,
} from "../../02-ads-analysis/index.js";

export function registerInsightRoutes(app: FastifyInstance, service: AdsAnalysisService): void {
  app.post("/api/v1/insights/summary", async (req, reply) => {
    const parsed = InsightsQuerySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    }
    const summary = await service.summarize(parsed.data);
    return summary;
  });

  app.post("/api/v1/insights/rows", async (req, reply) => {
    const parsed = InsightsQuerySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    }
    const result = await service.fetchInsights(parsed.data);
    return result;
  });
}
