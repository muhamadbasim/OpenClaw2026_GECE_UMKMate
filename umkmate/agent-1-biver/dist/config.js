/**
 * UMKMate Biver Agent — Configuration
 *
 * Loads configuration from environment variables with sensible defaults.
 */
export function loadConfig() {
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
function env(key, defaultValue) {
    return process.env[key] ?? defaultValue;
}
function envInt(key, defaultValue) {
    const raw = process.env[key];
    if (raw === undefined)
        return defaultValue;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : defaultValue;
}
function envLogLevel(key, defaultValue) {
    const raw = process.env[key];
    const valid = ['debug', 'info', 'warn', 'error'];
    if (raw && valid.includes(raw)) {
        return raw;
    }
    return defaultValue;
}
//# sourceMappingURL=config.js.map