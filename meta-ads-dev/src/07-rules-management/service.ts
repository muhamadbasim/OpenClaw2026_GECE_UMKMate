/**
 * Rules service — CRUD + state transitions + audit. No Meta call required for
 * draft management; publishing to Meta lives in a later integration step.
 */
import { eq } from "drizzle-orm";
import type { Database } from "../00-foundation/db/client.js";
import { ruleDrafts } from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import type { AuditWriter } from "../00-foundation/audit/index.js";
import {
  CreateRuleSchema,
  type CreateRule,
  type UpdateRule,
  UpdateRuleSchema,
  RuleStateChangeSchema,
  type RuleStateChange,
  type RuleState,
  type RuleEvaluationSpec,
  type RuleExecutionSpec,
} from "./schemas.js";
import { describeRule } from "./readable.js";

export interface RuleRecord {
  id: number;
  name: string;
  description: string | null;
  state: RuleState;
  evaluationSpec: RuleEvaluationSpec;
  executionSpec: RuleExecutionSpec;
  metaRuleId: string | null;
  version: number;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
  /** Human-readable description (computed). */
  readable: string;
}

interface ServiceDeps {
  db: Database;
  logger: Logger;
  audit: AuditWriter;
}

function hydrate(row: typeof ruleDrafts.$inferSelect): RuleRecord {
  const evaluationSpec = row.evaluationSpec as RuleEvaluationSpec;
  const executionSpec = row.executionSpec as RuleExecutionSpec;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    state: row.state as RuleState,
    evaluationSpec,
    executionSpec,
    metaRuleId: row.metaRuleId,
    version: row.version,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    readable: describeRule({ name: row.name, evaluationSpec, executionSpec }),
  };
}

export interface RulesService {
  list(): Promise<RuleRecord[]>;
  get(id: number): Promise<RuleRecord | null>;
  create(input: CreateRule): Promise<RuleRecord>;
  update(input: UpdateRule): Promise<RuleRecord>;
  changeState(input: RuleStateChange): Promise<RuleRecord>;
  delete(id: number, actor: string): Promise<void>;
}

export function createRulesService(deps: ServiceDeps): RulesService {
  const log = deps.logger.child({ component: "rules" });

  return {
    async list() {
      const rows = await deps.db.select().from(ruleDrafts);
      return rows.map(hydrate);
    },

    async get(id) {
      const [row] = await deps.db.select().from(ruleDrafts).where(eq(ruleDrafts.id, id)).limit(1);
      return row ? hydrate(row) : null;
    },

    async create(rawInput) {
      const input = CreateRuleSchema.parse(rawInput);
      const correlationId = deps.audit.newCorrelationId();
      const [row] = await deps.db
        .insert(ruleDrafts)
        .values({
          name: input.name,
          description: input.description,
          state: "draft",
          evaluationSpec: input.evaluationSpec,
          executionSpec: input.executionSpec,
          createdBy: input.createdBy,
        })
        .returning();
      if (!row) throw new Error("rule insert returned no row");
      log.info({ correlationId, id: row.id, name: row.name }, "rule draft created");
      await deps.audit.write({
        correlationId,
        actor: input.createdBy,
        action: "rule.create",
        objectType: "rule_draft",
        objectId: String(row.id),
        reason: input.description ?? "rule created",
        diff: { name: input.name, evaluationSpec: input.evaluationSpec, executionSpec: input.executionSpec },
        outcome: "success",
      });
      return hydrate(row);
    },

    async update(rawInput) {
      const input = UpdateRuleSchema.parse(rawInput);
      const existing = await this.get(input.id);
      if (!existing) throw new Error(`rule not found: ${input.id}`);
      const correlationId = deps.audit.newCorrelationId();
      const patch: Partial<typeof ruleDrafts.$inferInsert> = {
        updatedAt: new Date(),
        version: existing.version + 1,
      };
      if (input.name !== undefined) patch.name = input.name;
      if (input.description !== undefined) patch.description = input.description;
      if (input.evaluationSpec !== undefined) patch.evaluationSpec = input.evaluationSpec;
      if (input.executionSpec !== undefined) patch.executionSpec = input.executionSpec;
      const [row] = await deps.db
        .update(ruleDrafts)
        .set(patch)
        .where(eq(ruleDrafts.id, input.id))
        .returning();
      if (!row) throw new Error("rule update returned no row");
      await deps.audit.write({
        correlationId,
        actor: input.createdBy ?? "operator:unknown",
        action: "rule.update",
        objectType: "rule_draft",
        objectId: String(row.id),
        reason: "rule edited",
        diff: { from: existing, to: hydrate(row) },
        outcome: "success",
      });
      return hydrate(row);
    },

    async changeState(rawInput) {
      const input = RuleStateChangeSchema.parse(rawInput);
      const existing = await this.get(input.id);
      if (!existing) throw new Error(`rule not found: ${input.id}`);
      const correlationId = deps.audit.newCorrelationId();
      const [row] = await deps.db
        .update(ruleDrafts)
        .set({ state: input.state, updatedAt: new Date() })
        .where(eq(ruleDrafts.id, input.id))
        .returning();
      if (!row) throw new Error("rule state update returned no row");
      await deps.audit.write({
        correlationId,
        actor: input.actor,
        action: `rule.state.${input.state}`,
        objectType: "rule_draft",
        objectId: String(row.id),
        reason: input.reason,
        diff: { from: existing.state, to: input.state },
        outcome: "success",
      });
      return hydrate(row);
    },

    async delete(id, actor) {
      const existing = await this.get(id);
      if (!existing) return;
      const correlationId = deps.audit.newCorrelationId();
      await deps.db.delete(ruleDrafts).where(eq(ruleDrafts.id, id));
      await deps.audit.write({
        correlationId,
        actor,
        action: "rule.delete",
        objectType: "rule_draft",
        objectId: String(id),
        reason: "rule deleted",
        diff: { removed: existing },
        outcome: "success",
      });
    },
  };
}
