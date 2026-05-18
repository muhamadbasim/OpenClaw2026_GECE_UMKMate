import type { FastifyInstance } from "fastify";
import {
  BriefSchema,
  GenerateRequestSchema,
  ReviewRequestSchema,
  type CopywritingService,
} from "../../06-copywriting-lab/index.js";

export function registerCopyRoutes(app: FastifyInstance, service: CopywritingService): void {
  app.post("/api/v1/copy/briefs", async (req, reply) => {
    const parsed = BriefSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.upsertBrief(parsed.data);
  });

  app.get<{ Params: { id: string } }>("/api/v1/copy/briefs/:id", async (req, reply) => {
    const brief = await service.getBrief(req.params.id);
    if (!brief) return reply.code(404).send({ error: "not_found" });
    return brief;
  });

  app.get<{ Params: { id: string } }>("/api/v1/copy/briefs/:id/variants", async (req) => {
    const variants = await service.listVariants(req.params.id);
    return { variants };
  });

  app.post("/api/v1/copy/generate", async (req, reply) => {
    const parsed = GenerateRequestSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.generateAndStore(parsed.data);
  });

  app.post("/api/v1/copy/review", async (req, reply) => {
    const parsed = ReviewRequestSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.review(parsed.data);
  });
}
