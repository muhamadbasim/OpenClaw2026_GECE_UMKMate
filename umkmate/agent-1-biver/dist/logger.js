/**
 * UMKMate Biver Agent — Audit Logger
 *
 * Structured logging with pino. Writes JSON lines to a configurable file path.
 * Each invocation gets a unique correlation_id.
 */
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { pino, transport } from 'pino';
export function createAuditLogger(config) {
    const correlationId = randomUUID();
    // Ensure log directory exists
    const logDir = dirname(config.logFilePath);
    mkdirSync(logDir, { recursive: true });
    const pinoTransport = transport({
        targets: [
            {
                target: 'pino/file',
                options: { destination: config.logFilePath, mkdir: true },
                level: config.level,
            },
            {
                target: 'pino-pretty',
                options: { colorize: true },
                level: config.level,
            },
        ],
    });
    const logger = pino({ level: config.level }, pinoTransport);
    function sanitizePayload(payload) {
        const sanitized = { ...payload };
        const sensitiveKeys = ['apikey', 'api_key', 'token', 'secret', 'password', 'authorization'];
        for (const key of Object.keys(sanitized)) {
            if (sensitiveKeys.some((sk) => key.toLowerCase().includes(sk))) {
                sanitized[key] = '[REDACTED]';
            }
        }
        return sanitized;
    }
    function writeEntry(level, event, data) {
        const entry = {
            correlation_id: correlationId,
            timestamp: new Date().toISOString(),
            level,
            event,
            data: sanitizePayload(data),
        };
        switch (level) {
            case 'info':
                logger.info(entry);
                break;
            case 'warn':
                logger.warn(entry);
                break;
            case 'error':
                logger.error(entry);
                break;
            case 'fatal':
                logger.fatal(entry);
                break;
        }
    }
    return {
        logRequest(endpoint, payload) {
            writeEntry('info', 'api_request', { endpoint, payload: sanitizePayload(payload) });
        },
        logResponse(statusCode, body) {
            writeEntry('info', 'api_response', { statusCode, body });
        },
        logError(severity, message, stack) {
            writeEntry(severity, 'error', { message, stack });
        },
        logResult(result) {
            writeEntry('info', 'agent_result', { ...result });
        },
        logEvent(level, event, data) {
            writeEntry(level, event, data);
        },
        getCorrelationId() {
            return correlationId;
        },
    };
}
//# sourceMappingURL=logger.js.map