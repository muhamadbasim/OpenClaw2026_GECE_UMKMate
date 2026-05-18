/**
 * Copywriting Lab — Phase 6 / blueprint Delivery #9.
 *
 * - Generate copy variants based on a brief
 * - Review existing copy with rubric scoring
 * - Persist briefs + versioned copy_variants
 *
 * Pure deterministic templates for now — no external LLM. Keeps cost zero
 * and behavior predictable. Swappable later.
 */
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "../00-foundation/db/client.js";
import { briefs, copyVariants } from "../00-foundation/db/schema.js";
import type { Logger } from "../00-foundation/logging/index.js";
import {
  type BriefInput,
  type CopyDraft,
  generateVariants,
  scoreCopy,
} from "./rubric.js";

export const BriefSchema = z.object({
  id: z.string().min(1).max(80),
  productName: z.string().min(1).max(120),
  audience: z.string().min(1).max(200),
  valueProps: z.array(z.string().min(1).max(280)).min(1).max(10),
  tone: z.enum(["conversational", "professional", "urgent"]).default("conversational"),
  locale: z.enum(["id", "en"]).default("id"),
  notes: z.string().max(1000).optional(),
});
export type Brief = z.infer<typeof BriefSchema>;

export const GenerateRequestSchema = z.object({
  briefId: z.string().min(1),
  count: z.number().int().min(1).max(10).default(3),
});
export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

export const ReviewRequestSchema = z.object({
  draft: z.object({
    headline: z.string().optional(),
    primaryText: z.string().optional(),
    description: z.string().optional(),
    callToAction: z.string().optional(),
  }),
});
export type ReviewRequest = z.infer<typeof ReviewRequestSchema>;

interface ServiceDeps {
  db: Database;
  logger: Logger;
}

export interface CopywritingService {
  upsertBrief(brief: Brief): Promise<Brief>;
  getBrief(briefId: string): Promise<Brief | null>;
  listVariants(briefId: string): Promise<(CopyDraft & { id: number; version: number })[]>;
  generateAndStore(req: GenerateRequest): Promise<{ variantIds: number[]; drafts: CopyDraft[] }>;
  review(req: ReviewRequest): ReturnType<typeof scoreCopy>;
}

export function createCopywritingService(deps: ServiceDeps): CopywritingService {
  const log = deps.logger.child({ component: "copywriting" });

  return {
    async upsertBrief(rawBrief) {
      const brief = BriefSchema.parse(rawBrief);
      await deps.db
        .insert(briefs)
        .values({
          id: brief.id,
          productName: brief.productName,
          audience: brief.audience,
          valueProps: brief.valueProps,
          tone: brief.tone,
          locale: brief.locale,
          notes: brief.notes,
        })
        .onConflictDoUpdate({
          target: briefs.id,
          set: {
            productName: brief.productName,
            audience: brief.audience,
            valueProps: brief.valueProps,
            tone: brief.tone,
            locale: brief.locale,
            notes: brief.notes,
          },
        });
      return brief;
    },

    async getBrief(briefId) {
      const [row] = await deps.db.select().from(briefs).where(eq(briefs.id, briefId)).limit(1);
      if (!row) return null;
      return BriefSchema.parse({
        id: row.id,
        productName: row.productName,
        audience: row.audience,
        valueProps: row.valueProps,
        tone: row.tone ?? "conversational",
        locale: row.locale ?? "id",
        notes: row.notes ?? undefined,
      });
    },

    async listVariants(briefId) {
      const rows = await deps.db
        .select()
        .from(copyVariants)
        .where(eq(copyVariants.briefId, briefId))
        .orderBy(desc(copyVariants.version));
      return rows.map((r) => ({
        id: r.id,
        version: r.version,
        headline: r.headline ?? undefined,
        primaryText: r.primaryText ?? undefined,
        description: r.description ?? undefined,
        callToAction: r.callToAction ?? undefined,
      }));
    },

    async generateAndStore(rawReq) {
      const req = GenerateRequestSchema.parse(rawReq);
      const brief = await this.getBrief(req.briefId);
      if (!brief) throw new Error(`brief not found: ${req.briefId}`);

      const drafts = generateVariants(brief as BriefInput, req.count);

      // Find current max version.
      const existing = await deps.db
        .select({ version: copyVariants.version })
        .from(copyVariants)
        .where(eq(copyVariants.briefId, brief.id))
        .orderBy(desc(copyVariants.version))
        .limit(1);
      let nextVersion = (existing[0]?.version ?? 0) + 1;

      const variantIds: number[] = [];
      for (const d of drafts) {
        const score = scoreCopy(d);
        const [row] = await deps.db
          .insert(copyVariants)
          .values({
            briefId: brief.id,
            version: nextVersion++,
            headline: d.headline,
            primaryText: d.primaryText,
            description: d.description,
            callToAction: d.callToAction,
            rubricScores: score as unknown as Record<string, unknown>,
            locale: brief.locale,
            metadata: { tone: brief.tone, generatedAt: new Date().toISOString() },
          })
          .returning();
        if (row) variantIds.push(row.id);
      }
      log.info({ briefId: brief.id, count: drafts.length }, "copy variants generated");
      return { variantIds, drafts };
    },

    review(rawReq) {
      const req = ReviewRequestSchema.parse(rawReq);
      return scoreCopy(req.draft);
    },
  };
}

export * from "./rubric.js";
