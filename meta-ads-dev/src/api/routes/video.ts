import type { FastifyInstance } from "fastify";
import { SubmitVideoSchema, type VideoService } from "../../08-video-generator/index.js";

export function registerVideoRoutes(app: FastifyInstance, service: VideoService): void {
  app.post("/api/v1/video/tasks", async (req, reply) => {
    const parsed = SubmitVideoSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.submit(parsed.data);
  });

  app.get<{ Params: { id: string } }>("/api/v1/video/tasks/:id/poll", async (req, reply) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return reply.code(400).send({ error: "validation_error" });
    return service.poll(id);
  });

  app.get("/api/v1/video/tasks", async () => ({ tasks: await service.list() }));
}
