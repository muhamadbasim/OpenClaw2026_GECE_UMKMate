/**
 * KIE Image Generator — Phase 5 / blueprint Delivery #7.
 *
 * Submits image generation/editing tasks to KIE.ai, tracks status (callback or poll),
 * persists results into `kie_tasks` and `content_assets` per blueprint §Data strategy.
 */
import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "../00-foundation/db/client.js";
import { contentAssets, kieTasks } from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import type { AuditWriter } from "../00-foundation/audit/index.js";
import type { KieClient } from "../00-foundation/http/kie-client.js";

export const SubmitTaskSchema = z.object({
  prompt: z.string().min(1).max(4000),
  /** Optional reference images for editing. */
  inputImages: z.array(z.string().url()).optional(),
  size: z.enum(["1024x1024", "1024x1536", "1536x1024"]).default("1024x1024"),
  /** Optional callback override; defaults to KIE_CALLBACK_BASE_URL. */
  callbackUrl: z.string().url().optional(),
  actor: z.string().default("operator:unknown"),
});
export type SubmitTask = z.infer<typeof SubmitTaskSchema>;

export const KieCallbackSchema = z.object({
  taskId: z.string(),
  state: z.enum(["succeeded", "failed", "running"]),
  outputs: z.array(z.object({ url: z.string().url(), expiresAt: z.string().datetime().optional() })).optional(),
  error: z.unknown().optional(),
});
export type KieCallback = z.infer<typeof KieCallbackSchema>;

interface ServiceDeps {
  db: Database;
  logger: Logger;
  audit: AuditWriter;
  kie: KieClient;
  defaultCallbackUrl: string;
}

export interface KieTaskRecord {
  id: number;
  correlationId: string;
  externalTaskId: string | null;
  state: "queued" | "running" | "succeeded" | "failed" | "cancelled";
  prompt: string | null;
  outputs: unknown;
}

export interface KieImageService {
  submit(input: SubmitTask): Promise<KieTaskRecord>;
  poll(externalTaskId: string): Promise<KieTaskRecord>;
  handleCallback(payload: KieCallback): Promise<KieTaskRecord>;
  list(state?: KieTaskRecord["state"]): Promise<KieTaskRecord[]>;
}

function hydrate(row: typeof kieTasks.$inferSelect): KieTaskRecord {
  return {
    id: row.id,
    correlationId: row.correlationId,
    externalTaskId: row.externalTaskId,
    state: row.state,
    prompt: row.prompt,
    outputs: row.outputs,
  };
}

export function createKieImageService(deps: ServiceDeps): KieImageService {
  const log = deps.logger.child({ component: "kie-image" });

  return {
    async submit(rawInput) {
      const input = SubmitTaskSchema.parse(rawInput);
      const correlationId = deps.audit.newCorrelationId();
      const callbackUrl = input.callbackUrl ?? deps.defaultCallbackUrl;

      const [row] = await deps.db
        .insert(kieTasks)
        .values({
          correlationId,
          state: "queued",
          prompt: input.prompt,
          inputs: input,
          callbackUrl: callbackUrl || null,
        })
        .returning();
      if (!row) throw new Error("kie task insert returned no row");

      try {
        const res = await deps.kie.call<{ data?: { taskId?: string } }>({
          method: "POST",
          path: "/api/v1/gpt4o-image/generate",
          body: {
            prompt: input.prompt,
            size: input.size,
            input_images: input.inputImages,
            callback_url: callbackUrl || undefined,
          },
        });
        const externalTaskId = res.data.data?.taskId;
        const [updated] = await deps.db
          .update(kieTasks)
          .set({ externalTaskId, state: "running" })
          .where(eq(kieTasks.id, row.id))
          .returning();
        log.info({ correlationId, externalTaskId }, "kie task submitted");
        await deps.audit.write({
          correlationId,
          actor: input.actor,
          provider: "kie",
          action: "kie.task.submit",
          objectType: "kie_task",
          objectId: externalTaskId ?? String(row.id),
          reason: "image generation requested",
          outcome: "success",
          metadata: { size: input.size },
        });
        return hydrate(updated ?? row);
      } catch (err) {
        await deps.db
          .update(kieTasks)
          .set({
            state: "failed",
            lastError:
              err && typeof err === "object" && "normalized" in err
                ? ((err as { normalized: never }).normalized as never)
                : ({ message: String(err) } as never),
            completedAt: new Date(),
          })
          .where(eq(kieTasks.id, row.id));
        await deps.audit.write({
          correlationId,
          actor: input.actor,
          provider: "kie",
          action: "kie.task.submit",
          objectType: "kie_task",
          reason: "image generation requested",
          outcome: "failure",
          error:
            err && typeof err === "object" && "normalized" in err
              ? ((err as { normalized: never }).normalized as never)
              : undefined,
        });
        throw err;
      }
    },

    async poll(externalTaskId) {
      const res = await deps.kie.call<{
        data?: { state?: string; outputs?: { url: string }[] };
      }>({
        method: "GET",
        path: `/api/v1/gpt4o-image/record-info`,
        query: { taskId: externalTaskId },
      });
      const remoteState = res.data.data?.state;
      const outputs = res.data.data?.outputs ?? [];
      let nextState: KieTaskRecord["state"] = "running";
      if (remoteState === "success" || remoteState === "succeeded") nextState = "succeeded";
      else if (remoteState === "failed") nextState = "failed";

      const [row] = await deps.db
        .update(kieTasks)
        .set({
          state: nextState,
          outputs: outputs as unknown as Record<string, unknown>,
          completedAt: nextState === "succeeded" || nextState === "failed" ? new Date() : null,
        })
        .where(eq(kieTasks.externalTaskId, externalTaskId))
        .returning();
      if (!row) throw new Error("kie task not found for poll");

      if (nextState === "succeeded" && outputs.length > 0) {
        for (const o of outputs) {
          await deps.db.insert(contentAssets).values({
            type: "image",
            sourceUrl: o.url,
            sourceTaskId: row.id,
            metadata: { fromKie: true } as unknown as Record<string, unknown>,
          });
        }
      }
      return hydrate(row);
    },

    async handleCallback(rawPayload) {
      const payload = KieCallbackSchema.parse(rawPayload);
      let nextState: KieTaskRecord["state"] = "running";
      if (payload.state === "succeeded") nextState = "succeeded";
      else if (payload.state === "failed") nextState = "failed";

      const [row] = await deps.db
        .update(kieTasks)
        .set({
          state: nextState,
          outputs: payload.outputs as unknown as Record<string, unknown>,
          lastError: payload.error as unknown as Record<string, unknown> | undefined,
          completedAt: nextState !== "running" ? new Date() : null,
        })
        .where(eq(kieTasks.externalTaskId, payload.taskId))
        .returning();
      if (!row) throw new Error("kie task not found for callback");

      if (nextState === "succeeded" && payload.outputs) {
        for (const o of payload.outputs) {
          await deps.db.insert(contentAssets).values({
            type: "image",
            sourceUrl: o.url,
            sourceTaskId: row.id,
            expiresAt: o.expiresAt ? new Date(o.expiresAt) : undefined,
            metadata: { fromKie: true, viaCallback: true } as unknown as Record<string, unknown>,
          });
        }
      }
      log.info(
        { externalTaskId: payload.taskId, state: nextState },
        "kie callback processed",
      );
      return hydrate(row);
    },

    async list(state) {
      const rows = state
        ? await deps.db.select().from(kieTasks).where(eq(kieTasks.state, state))
        : await deps.db.select().from(kieTasks);
      return rows.map(hydrate);
    },
  };
}
