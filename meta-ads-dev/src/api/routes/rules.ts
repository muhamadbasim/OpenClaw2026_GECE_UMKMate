import type { FastifyInstance } from "fastify";
import {
  CreateRuleSchema,
  RuleStateChangeSchema,
  UpdateRuleSchema,
  type RulesService,
} from "../../07-rules-management/index.js";

export function registerRuleRoutes(app: FastifyInstance, service: RulesService): void {
  app.get("/api/v1/rules", async () => {
    const rules = await service.list();
    return { rules };
  });

  app.get<{ Params: { id: string } }>("/api/v1/rules/:id", async (req, reply) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return reply.code(400).send({ error: "validation_error" });
    const rule = await service.get(id);
    if (!rule) return reply.code(404).send({ error: "not_found" });
    return rule;
  });

  app.post("/api/v1/rules", async (req, reply) => {
    const parsed = CreateRuleSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.create(parsed.data);
  });

  app.patch("/api/v1/rules", async (req, reply) => {
    const parsed = UpdateRuleSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.update(parsed.data);
  });

  app.post("/api/v1/rules/state", async (req, reply) => {
    const parsed = RuleStateChangeSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "validation_error", issues: parsed.error.issues });
    return service.changeState(parsed.data);
  });

  app.delete<{ Params: { id: string }; Querystring: { actor?: string } }>(
    "/api/v1/rules/:id",
    async (req, reply) => {
      const id = Number.parseInt(req.params.id, 10);
      if (!Number.isFinite(id)) return reply.code(400).send({ error: "validation_error" });
      await service.delete(id, req.query.actor ?? "operator:unknown");
      return reply.code(204).send();
    },
  );
}
