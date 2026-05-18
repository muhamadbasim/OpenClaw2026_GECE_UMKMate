/**
 * Credential state machine — implements blueprint §Security/auth rules:
 *
 *   When Meta token / KIE key fails, the system MUST:
 *     1. halt write flow
 *     2. persist error detail
 *     3. mark credential state as invalid
 *     4. ask the owner to provide new credentials
 *
 * This module is intentionally a thin coordinator. Provider clients call
 * `authManager.guard()` before any write and `authManager.recordFailure()` when
 * the error mapper classifies an error as auth/permission/credit related.
 */
import { eq } from "drizzle-orm";
import type { Database } from "../db/client.js";
import { metaConnections } from "../db/schema.js";
import { type NormalizedError, shouldHaltWrites } from "../errors/index.js";
import type { Logger } from "../logging/index.js";

export type CredentialState =
  | "unknown"
  | "valid"
  | "invalid"
  | "insufficient_permission"
  | "insufficient_credit"
  | "expired";

const KIND_TO_STATE: Record<string, CredentialState> = {
  auth_invalid: "invalid",
  auth_expired: "expired",
  permission_denied: "insufficient_permission",
  credit_exhausted: "insufficient_credit",
};

export class CredentialHaltError extends Error {
  readonly state: CredentialState;
  readonly provider: "meta" | "kie";
  constructor(provider: "meta" | "kie", state: CredentialState) {
    super(`Writes halted: ${provider} credential state is ${state}. Owner must re-provide credentials.`);
    this.name = "CredentialHaltError";
    this.provider = provider;
    this.state = state;
  }
}

export interface AuthManager {
  /** Throws CredentialHaltError if the provider is currently in a halt state. */
  guardMeta(adAccountId: string): Promise<void>;
  /** Persist a normalized provider error and flip credential state if applicable. */
  recordFailure(adAccountId: string, err: NormalizedError): Promise<void>;
  /** Mark a connection as healthy after a successful call. */
  markHealthy(adAccountId: string): Promise<void>;
  getMetaState(adAccountId: string): Promise<CredentialState>;
}

export function createAuthManager(db: Database, logger: Logger): AuthManager {
  const log = logger.child({ component: "auth" });

  async function ensureConnection(adAccountId: string): Promise<void> {
    await db
      .insert(metaConnections)
      .values({ adAccountId, state: "unknown" })
      .onConflictDoNothing({ target: metaConnections.adAccountId });
  }

  return {
    async getMetaState(adAccountId) {
      const [row] = await db
        .select({ state: metaConnections.state })
        .from(metaConnections)
        .where(eq(metaConnections.adAccountId, adAccountId))
        .limit(1);
      return (row?.state as CredentialState | undefined) ?? "unknown";
    },

    async guardMeta(adAccountId) {
      await ensureConnection(adAccountId);
      const state = await this.getMetaState(adAccountId);
      if (state !== "valid" && state !== "unknown") {
        log.warn({ adAccountId, state }, "Meta write blocked by auth manager");
        throw new CredentialHaltError("meta", state);
      }
    },

    async recordFailure(adAccountId, err) {
      await ensureConnection(adAccountId);
      const newState = KIND_TO_STATE[err.kind];
      if (!newState || !shouldHaltWrites(err)) {
        // Transient/validation errors don't flip the connection state.
        return;
      }
      log.error(
        { adAccountId, provider: err.provider, kind: err.kind, code: err.code, fbtraceId: err.fbtraceId },
        "Credential failure recorded — write flow halted",
      );
      await db
        .update(metaConnections)
        .set({
          state: newState,
          lastError: err as unknown as Record<string, unknown>,
          invalidatedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaConnections.adAccountId, adAccountId));
    },

    async markHealthy(adAccountId) {
      await ensureConnection(adAccountId);
      await db
        .update(metaConnections)
        .set({ state: "valid", lastCheckedAt: new Date(), updatedAt: new Date() })
        .where(eq(metaConnections.adAccountId, adAccountId));
    },
  };
}
