/**
 * Shared Zod schemas used at module boundaries.
 */
import { z } from "zod";

/** Used by error responses and audit metadata. */
export const CorrelationIdSchema = z.string().uuid();

/** Meta object identifiers. */
export const MetaIdSchema = z.string().regex(/^[0-9_:.-]+$/, "expected numeric Meta ID");

export const MetaObjectLevelSchema = z.enum(["campaign", "adset", "ad"]);
export type MetaObjectLevel = z.infer<typeof MetaObjectLevelSchema>;

export const PaginationQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});
export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export const HealthResponseSchema = z.object({
  status: z.enum(["ok", "degraded"]),
  uptimeSec: z.number(),
  version: z.string(),
  checks: z.object({
    db: z.enum(["ok", "fail", "skipped"]),
    queue: z.enum(["ok", "fail", "skipped"]),
  }),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
