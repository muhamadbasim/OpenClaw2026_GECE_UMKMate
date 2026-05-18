/**
 * Pino logger factory. Pretty in dev, JSON in production.
 */
import pino, { type Logger, type LoggerOptions } from "pino";
import type { Config } from "../config/index.js";

export type { Logger };

export function createLogger(config: Config, name = "meta-ads-dev"): Logger {
  const isDev = config.NODE_ENV !== "production";
  const options: LoggerOptions = {
    name,
    level: config.LOG_LEVEL,
    base: { env: config.NODE_ENV },
    redact: {
      paths: [
        "META_APP_SECRET",
        "META_ACCESS_TOKEN",
        "KIE_API_KEY",
        "*.password",
        "*.token",
        "*.secret",
        "*.access_token",
        "headers.authorization",
        "headers.cookie",
      ],
      remove: true,
    },
  };

  if (isDev) {
    return pino({
      ...options,
      transport: {
        target: "pino-pretty",
        options: { colorize: true, translateTime: "HH:MM:ss", ignore: "pid,hostname,env" },
      },
    });
  }

  return pino(options);
}
