/**
 * Audit writer — every write to a provider must call this.
 * Per blueprint Core Principle #4: "Semua write ke provider wajib punya audit trail."
 */
import { randomUUID } from "node:crypto";
import type { Database } from "../db/client.js";
import { operationAudits } from "../db/schema.js";
import type { NormalizedError } from "../errors/index.js";

export interface AuditEntry {
  correlationId?: string;
  actor: string;
  provider?: "meta" | "kie";
  action: string;
  objectType?: string;
  objectId?: string;
  reason?: string;
  diff?: unknown;
  outcome: "success" | "failure" | "partial";
  error?: NormalizedError;
  metadata?: Record<string, unknown>;
}

export interface AuditWriter {
  write(entry: AuditEntry): Promise<{ id: number; correlationId: string }>;
  newCorrelationId(): string;
}

export function createAuditWriter(db: Database): AuditWriter {
  return {
    newCorrelationId: () => randomUUID(),
    async write(entry) {
      const correlationId = entry.correlationId ?? randomUUID();
      const [row] = await db
        .insert(operationAudits)
        .values({
          correlationId,
          actor: entry.actor,
          provider: entry.provider,
          action: entry.action,
          objectType: entry.objectType,
          objectId: entry.objectId,
          reason: entry.reason,
          diff: entry.diff as Record<string, unknown> | undefined,
          outcome: entry.outcome,
          error: entry.error as Record<string, unknown> | undefined,
          metadata: entry.metadata,
        })
        .returning({ id: operationAudits.id });
      if (!row) throw new Error("audit insert returned no row");
      return { id: row.id, correlationId };
    },
  };
}
