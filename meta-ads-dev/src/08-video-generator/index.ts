/**
 * Video Generator — Phase 8 (provider-agnostic video generation).
 *
 * Per blueprint Core Principle #3: video gen is wrapped behind a provider abstraction
 * so we don't lock to one vendor. The default provider is "stub" — useful for
 * developer flow without burning credits. Real providers can be plugged in later.
 */
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Database } from "../00-foundation/db/client.js";
import { contentAssets, videoTasks } from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import type { AuditWriter } from "../00-foundation/audit/index.js";

export interface VideoProvider {
  name: "kie" | "stub";
  submit(input: VideoSubmitInput): Promise<{ externalTaskId: string }>;
  poll(externalTaskId: string): Promise<VideoPollResult>;
}

export interface VideoSubmitInput {
  prompt: string;
  durationSec?: number;
  aspectRatio?: "16:9" | "9:16" | "1:1";
  inputs?: Record<string, unknown>;
}

export interface VideoPollResult {
  state: "queued" | "running" | "succeeded" | "failed";
  outputs?: { url: string; durationSec?: number }[];
  error?: unknown;
}

export const SubmitVideoSchema = z.object({
  prompt: z.string().min(1).max(4000),
  durationSec: z.number().int().positive().max(120).optional(),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"]).default("9:16"),
  inputs: z.record(z.unknown()).optional(),
  actor: z.string().default("operator:unknown"),
});
export type SubmitVideo = z.infer<typeof SubmitVideoSchema>;

interface ServiceDeps {
  db: Database;
  logger: Logger;
  audit: AuditWriter;
  provider: VideoProvider;
}

export interface VideoTaskRecord {
  id: number;
  correlationId: string;
  provider: "kie" | "stub";
  externalTaskId: string | null;
  state: "queued" | "running" | "succeeded" | "failed" | "cancelled";
  prompt: string | null;
  outputs: unknown;
}

export interface VideoService {
  submit(input: SubmitVideo): Promise<VideoTaskRecord>;
  poll(taskId: number): Promise<VideoTaskRecord>;
  list(): Promise<VideoTaskRecord[]>;
}

function hydrate(row: typeof videoTasks.$inferSelect): VideoTaskRecord {
  return {
    id: row.id,
    correlationId: row.correlationId,
    provider: row.provider,
    externalTaskId: row.externalTaskId,
    state: row.state,
    prompt: row.prompt,
    outputs: row.outputs,
  };
}

/**
 * Stub provider — pretends to generate, returns a placeholder URL after one poll.
 * Useful for local dev and tests without burning real video credits.
 */
export function createStubProvider(): VideoProvider {
  const memory = new Map<string, { submittedAt: number; prompt: string }>();
  return {
    name: "stub",
    async submit(input) {
      const externalTaskId = `stub_${randomUUID()}`;
      memory.set(externalTaskId, { submittedAt: Date.now(), prompt: input.prompt });
      return { externalTaskId };
    },
    async poll(externalTaskId) {
      const meta = memory.get(externalTaskId);
      if (!meta) return { state: "failed", error: { reason: "task not found" } };
      // Simulate a 2s render — anything older than that "succeeds".
      if (Date.now() - meta.submittedAt < 2000) return { state: "running" };
      return {
        state: "succeeded",
        outputs: [
          {
            url: `https://stub.local/video/${externalTaskId}.mp4`,
            durationSec: 6,
          },
        ],
      };
    },
  };
}

export function createVideoService(deps: ServiceDeps): VideoService {
  const log = deps.logger.child({ component: "video-gen", provider: deps.provider.name });

  return {
    async submit(rawInput) {
      const input = SubmitVideoSchema.parse(rawInput);
      const correlationId = deps.audit.newCorrelationId();
      const [row] = await deps.db
        .insert(videoTasks)
        .values({
          correlationId,
          provider: deps.provider.name,
          state: "queued",
          prompt: input.prompt,
          inputs: input,
        })
        .returning();
      if (!row) throw new Error("video task insert returned no row");

      try {
        const { externalTaskId } = await deps.provider.submit(input);
        const [updated] = await deps.db
          .update(videoTasks)
          .set({ externalTaskId, state: "running" })
          .where(eq(videoTasks.id, row.id))
          .returning();
        log.info({ correlationId, externalTaskId }, "video task submitted");
        await deps.audit.write({
          correlationId,
          actor: input.actor,
          action: "video.task.submit",
          objectType: "video_task",
          objectId: externalTaskId,
          reason: "video generation requested",
          outcome: "success",
          metadata: { provider: deps.provider.name, aspectRatio: input.aspectRatio },
        });
        return hydrate(updated ?? row);
      } catch (err) {
        await deps.db
          .update(videoTasks)
          .set({
            state: "failed",
            lastError: { message: String(err) } as unknown as Record<string, unknown>,
            completedAt: new Date(),
          })
          .where(eq(videoTasks.id, row.id));
        throw err;
      }
    },

    async poll(taskId) {
      const [existing] = await deps.db
        .select()
        .from(videoTasks)
        .where(eq(videoTasks.id, taskId))
        .limit(1);
      if (!existing) throw new Error(`video task not found: ${taskId}`);
      if (!existing.externalTaskId) return hydrate(existing);
      if (existing.state === "succeeded" || existing.state === "failed") return hydrate(existing);

      const result = await deps.provider.poll(existing.externalTaskId);
      const [row] = await deps.db
        .update(videoTasks)
        .set({
          state: result.state,
          outputs: result.outputs as unknown as Record<string, unknown> | undefined,
          lastError: result.error as unknown as Record<string, unknown> | undefined,
          completedAt: result.state === "succeeded" || result.state === "failed" ? new Date() : null,
        })
        .where(eq(videoTasks.id, taskId))
        .returning();
      if (!row) throw new Error("video task update returned no row");

      if (result.state === "succeeded" && result.outputs) {
        for (const o of result.outputs) {
          await deps.db.insert(contentAssets).values({
            type: "video",
            sourceUrl: o.url,
            durationSec: o.durationSec,
            sourceTaskId: row.id,
            metadata: { provider: deps.provider.name } as unknown as Record<string, unknown>,
          });
        }
      }
      return hydrate(row);
    },

    async list() {
      const rows = await deps.db.select().from(videoTasks);
      return rows.map(hydrate);
    },
  };
}
