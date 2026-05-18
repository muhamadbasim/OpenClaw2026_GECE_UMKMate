/**
 * Config loader with Zod validation.
 * Per blueprint §Security/auth rules: missing critical config triggers stop-and-ask-owner,
 * not silent fallback.
 */
import { z } from "zod";

const ConfigSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(3020),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  DATABASE_URL: z.string().url(),

  META_APP_ID: z.string().default(""),
  META_APP_SECRET: z.string().default(""),
  META_ACCESS_TOKEN: z.string().default(""),
  META_AD_ACCOUNT_ID: z.string().default(""),
  META_API_VERSION: z.string().default("v21.0"),

  KIE_API_KEY: z.string().default(""),
  KIE_API_BASE_URL: z.string().url().default("https://api.kie.ai"),
  KIE_CALLBACK_BASE_URL: z.string().default(""),

  WORKER_CONCURRENCY: z.coerce.number().int().positive().default(2),
});

export type Config = z.infer<typeof ConfigSchema>;

let cached: Config | null = null;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  if (cached) return cached;
  const result = ConfigSchema.safeParse(env);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid configuration:\n${issues}`);
  }
  cached = result.data;
  return cached;
}

/** Indicates whether Meta credentials are present in env (not whether they're valid). */
export function hasMetaCredentials(c: Config): boolean {
  return Boolean(c.META_APP_ID && c.META_APP_SECRET && c.META_ACCESS_TOKEN && c.META_AD_ACCOUNT_ID);
}

/** Indicates whether KIE credentials are present in env. */
export function hasKieCredentials(c: Config): boolean {
  return Boolean(c.KIE_API_KEY);
}

export function resetConfigForTests(): void {
  cached = null;
}
