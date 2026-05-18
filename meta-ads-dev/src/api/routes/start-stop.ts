import type { FastifyInstance } from "fastify";
import {
  ToggleRequestSchema,
  type StartStopService,
} from "../../03-start-stop-ads/index.js";

export function registerStartStopRoutes(app: FastifyInstance, service: StartStopService): void {
  app.post("/api/v1/delivery/toggle", async (req, reply) => {
    const parsed = ToggleRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    }
    const result = await service.toggle(parsed.data);
    return result;
  });
}
