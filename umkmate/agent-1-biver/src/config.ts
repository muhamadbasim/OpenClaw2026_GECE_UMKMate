/**
 * UMKMate Biver Agent — Configuration
 *
 * Loads configuration from environment variables with sensible defaults.
 */

import type { AgentConfig } from './types.js';

export function loadConfig(): AgentConfig {
  return {
    biver: {
      apiKey: env('BIVER_API_KEY', ''),
      baseUrl: env('BIVER_BASE_URL', 'https://api.biver.id'),
      timeoutMs: envInt('BIVER_TIMEOUT_MS', 30_000),
    },
    notifier: {
      whatsappApiUrl: env('WHATSAPP_API_URL', 'https://graph.facebook.com/v18.0'),
      whatsappApiToken: env('WHATSAPP_API_TOKEN', ''),
      timeoutMs: envInt('WHATSAPP_TIMEOUT_MS', 5_000),
    },
    logger: {
      logFilePath: env('AUDIT_LOG_PATH', './logs/audit.jsonl'),
      level: envLogLevel('LOG_LEVEL', 'info'),
    },
    retry: {
      maxRetries: envInt('RETRY_MAX_RETRIES', 1),
      delayMs: envInt('RETRY_DELAY_MS', 2_000),
      retryableStatuses: [429, 500, 502, 503, 504],
      retryOnTimeout: true,
    },
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function env(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

function envInt(key: string, defaultValue: number): number {
  const raw = process.env[key];
  if (raw === undefined) return defaultValue;
  const parsed = parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : defaultValue;
}

function envLogLevel(
  key: string,
  defaultValue: 'debug' | 'info' | 'warn' | 'error',
): 'debug' | 'info' | 'warn' | 'error' {
  const raw = process.env[key];
  const valid = ['debug', 'info', 'warn', 'error'] as const;
  if (raw && (valid as readonly string[]).includes(raw)) {
    return raw as 'debug' | 'info' | 'warn' | 'error';
  }
  return defaultValue;
}
