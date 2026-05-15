/**
 * UMKMate Biver Agent — Retry Handler
 *
 * Retries an async operation once on 5xx/429/timeout errors.
 * Does NOT retry on other 4xx errors.
 * Fixed 2-second delay between attempts.
 */
import { type RetryOptions } from './types.js';
export declare function withRetry<T>(operation: () => Promise<T>, options: RetryOptions): Promise<T>;
//# sourceMappingURL=retry-handler.d.ts.map