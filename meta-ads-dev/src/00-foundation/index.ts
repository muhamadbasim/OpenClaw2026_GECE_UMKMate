/**
 * Foundation barrel — composition root for shared services.
 */
export * from "./config/index.js";
export * from "./logging/index.js";
export * from "./db/client.js";
export * as schema from "./db/schema.js";
export * from "./errors/index.js";
export * from "./audit/index.js";
export * from "./auth/index.js";
export * from "./queue/index.js";
export * from "./contracts/index.js";
export * from "./http/meta-client.js";
export * from "./http/kie-client.js";

import { type Config, hasKieCredentials, hasMetaCredentials, loadConfig } from "./config/index.js";
import { type Logger, createLogger } from "./logging/index.js";
import { type Database, getDb } from "./db/client.js";
import { type AuthManager, createAuthManager } from "./auth/index.js";
import { type AuditWriter, createAuditWriter } from "./audit/index.js";
import { type MetaClient, createMetaClient } from "./http/meta-client.js";
import { type KieClient, createKieClient } from "./http/kie-client.js";

export interface FoundationContext {
  config: Config;
  logger: Logger;
  db: Database;
  auth: AuthManager;
  audit: AuditWriter;
  /** null when META_* env vars aren't set — callers must check before using. */
  meta: MetaClient | null;
  /** null when KIE_API_KEY isn't set. */
  kie: KieClient | null;
}

export function buildFoundation(name: string): FoundationContext {
  const config = loadConfig();
  const logger = createLogger(config, name);
  const db = getDb(config.DATABASE_URL);
  const auth = createAuthManager(db, logger);
  const audit = createAuditWriter(db);
  const meta = hasMetaCredentials(config)
    ? createMetaClient(
        {
          apiVersion: config.META_API_VERSION,
          accessToken: config.META_ACCESS_TOKEN,
          adAccountId: config.META_AD_ACCOUNT_ID,
        },
        { db, logger, auth },
      )
    : null;
  const kie = hasKieCredentials(config)
    ? createKieClient(
        { apiKey: config.KIE_API_KEY, baseUrl: config.KIE_API_BASE_URL },
        logger,
      )
    : null;
  if (!meta) {
    logger.warn(
      "Meta credentials not configured — write modules will return 409 credential_halt until owner provides env vars",
    );
  }
  if (!kie) {
    logger.warn("KIE credentials not configured — image generation routes will return 503");
  }
  return { config, logger, db, auth, audit, meta, kie };
}
