/**
 * UMKMate Biver Agent — Type Definitions
 *
 * All interfaces for the agent's input, output, configuration,
 * and Biver API request/response models.
 */
// ─── Retry Handler ───────────────────────────────────────────────────────────
export class ApiError extends Error {
    statusCode;
    responseBody;
    constructor(message, statusCode, responseBody) {
        super(message);
        this.statusCode = statusCode;
        this.responseBody = responseBody;
        this.name = 'ApiError';
    }
}
export class TimeoutError extends Error {
    constructor(message = 'Request timed out') {
        super(message);
        this.name = 'TimeoutError';
    }
}
//# sourceMappingURL=types.js.map