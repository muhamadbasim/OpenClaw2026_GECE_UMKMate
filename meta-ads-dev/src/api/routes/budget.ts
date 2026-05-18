import type { FastifyInstance } from "fastify";
import {
  BudgetChangeRequestSchema,
  type BudgetControlService,
} from "../../04-budget-control/index.js";

export function registerBudgetRoutes(app: FastifyInstance, service: BudgetControlService): void {
  app.post("/api/v1/budget/change", async (req, reply) => {
    const parsed = BudgetChangeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    }
    const result = await service.change(parsed.data);
    return result;
  });

  app.get<{ Params: { campaignId: string } }>(
    "/api/v1/budget/location/:campaignId",
    async (req, reply) => {
      const { campaignId } = req.params;
      if (!campaignId) {
        return reply.code(400).send({ error: "validation_error", message: "campaignId required" });
      }
      const result = await service.detectLocation(campaignId);
      return {
        ...result,
        syncedAt: result.syncedAt?.toISOString() ?? null,
      };
    },
  );
}
