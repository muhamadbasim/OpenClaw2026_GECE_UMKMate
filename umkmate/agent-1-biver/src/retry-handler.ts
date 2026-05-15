/**
 * UMKMate Biver Agent — Retry Handler
 *
 * Retries an async operation once on 5xx/429/timeout errors.
 * Does NOT retry on other 4xx errors.
 * Fixed 2-second delay between attempts.
 */

import { ApiError, TimeoutError, type RetryOptions } from './types.js';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryable(error: unknown, options: RetryOptions): boolean {
  if (error instanceof TimeoutError) {
    return options.retryOnTimeout;
  }
  if (error instanceof ApiError) {
    return options.retryableStatuses.includes(error.statusCode);
  }
  // Unknown errors (network failures, etc.) are retryable
  return true;
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: unknown) {
      lastError = error;

      // Don't retry if it's a non-retryable error
      if (!isRetryable(error, options)) {
        throw error;
      }

      // Don't retry if we've exhausted retries
      if (attempt >= options.maxRetries) {
        throw error;
      }

      // Wait before retrying
      await sleep(options.delayMs);
    }
  }

  // Should never reach here, but TypeScript needs it
  throw lastError;
}
