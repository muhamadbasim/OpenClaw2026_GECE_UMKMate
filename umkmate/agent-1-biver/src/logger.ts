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
import type { AgentResult, AuditLogEntry, LoggerConfig } from './types.js';

export interface AuditLogger {
  logRequest(endpoint: string, payload: Record<string, unknown>): void;
  logResponse(statusCode: number, body: Record<string, unknown>): void;
  logError(severity: 'warn' | 'error' | 'fatal', message: string, stack?: string): void;
  logResult(result: AgentResult): void;
  logEvent(level: AuditLogEntry['level'], event: string, data: Record<string, unknown>): void;
  getCorrelationId(): string;
}

export function createAuditLogger(config: LoggerConfig): AuditLogger {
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

  function sanitizePayload(payload: Record<string, unknown>): Record<string, unknown> {
    const sanitized = { ...payload };
    const sensitiveKeys = ['apikey', 'api_key', 'token', 'secret', 'password', 'authorization'];
    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some((sk) => key.toLowerCase().includes(sk))) {
        sanitized[key] = '[REDACTED]';
      }
    }
    return sanitized;
  }

  function writeEntry(level: AuditLogEntry['level'], event: string, data: Record<string, unknown>): void {
    const entry: AuditLogEntry = {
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
    logRequest(endpoint: string, payload: Record<string, unknown>): void {
      writeEntry('info', 'api_request', { endpoint, payload: sanitizePayload(payload) });
    },

    logResponse(statusCode: number, body: Record<string, unknown>): void {
      writeEntry('info', 'api_response', { statusCode, body });
    },

    logError(severity: 'warn' | 'error' | 'fatal', message: string, stack?: string): void {
      writeEntry(severity, 'error', { message, stack });
    },

    logResult(result: AgentResult): void {
      writeEntry('info', 'agent_result', { ...result });
    },

    logEvent(level: AuditLogEntry['level'], event: string, data: Record<string, unknown>): void {
      writeEntry(level, event, data);
    },

    getCorrelationId(): string {
      return correlationId;
    },
  };
}
