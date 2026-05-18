import type { FastifyInstance } from "fastify";
import {
  CreateAdSchema,
  CreateAdSetSchema,
  CreateCampaignSchema,
  SyncHierarchySchema,
  type ManageCampaignsService,
} from "../../01-manage-campaigns/index.js";

export function registerCampaignRoutes(app: FastifyInstance, service: ManageCampaignsService): void {
  app.post("/api/v1/campaigns", async (req, reply) => {
    const parsed = CreateCampaignSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.createCampaign(parsed.data);
  });

  app.post("/api/v1/adsets", async (req, reply) => {
    const parsed = CreateAdSetSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.createAdSet(parsed.data);
  });

  app.post("/api/v1/ads", async (req, reply) => {
    const parsed = CreateAdSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.createAd(parsed.data);
  });

  app.post("/api/v1/campaigns/sync", async (req, reply) => {
    const parsed = SyncHierarchySchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.syncHierarchy(parsed.data);
  });
}
