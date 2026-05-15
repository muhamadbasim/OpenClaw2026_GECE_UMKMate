/**
 * UMKMate Biver Agent — Audit Logger
 *
 * Structured logging with pino. Writes JSON lines to a configurable file path.
 * Each invocation gets a unique correlation_id.
 */
import type { AgentResult, AuditLogEntry, LoggerConfig } from './types.js';
export interface AuditLogger {
    logRequest(endpoint: string, payload: Record<string, unknown>): void;
    logResponse(statusCode: number, body: Record<string, unknown>): void;
    logError(severity: 'warn' | 'error' | 'fatal', message: string, stack?: string): void;
    logResult(result: AgentResult): void;
    logEvent(level: AuditLogEntry['level'], event: string, data: Record<string, unknown>): void;
    getCorrelationId(): string;
}
export declare function createAuditLogger(config: LoggerConfig): AuditLogger;
//# sourceMappingURL=logger.d.ts.map