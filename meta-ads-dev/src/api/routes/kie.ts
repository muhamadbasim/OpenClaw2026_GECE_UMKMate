import type { FastifyInstance } from "fastify";
import {
  KieCallbackSchema,
  SubmitTaskSchema,
  type KieImageService,
} from "../../05-kie-image-generator/index.js";

export function registerKieRoutes(app: FastifyInstance, service: KieImageService): void {
  app.post("/api/v1/kie/tasks", async (req, reply) => {
    const parsed = SubmitTaskSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.submit(parsed.data);
  });

  app.get<{ Params: { externalId: string } }>(
    "/api/v1/kie/tasks/:externalId/poll",
    async (req) => service.poll(req.params.externalId),
  );

  app.get("/api/v1/kie/tasks", async () => ({ tasks: await service.list() }));

  // KIE callback endpoint — must be reachable from the public internet (Caddy).
  app.post("/api/v1/kie/callback", async (req, reply) => {
    const parsed = KieCallbackSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.handleCallback(parsed.data);
  });
}
