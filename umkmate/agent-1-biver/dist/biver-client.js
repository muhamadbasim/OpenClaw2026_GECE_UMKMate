/**
 * UMKMate Biver Agent — Biver API Client
 *
 * HTTP client for the Biver.id REST API using native fetch.
 * Handles page generation, subdomain creation, product creation, and deployment.
 * Auth via X-API-Key header. 30s timeout per request.
 */
import { ApiError, TimeoutError } from './types.js';
export function createBiverClient(config) {
    async function request(method, path, body) {
        const url = `${config.baseUrl}${path}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'X-API-Key': config.apiKey,
                },
                body: body ? JSON.stringify(body) : undefined,
                signal: controller.signal,
            });
            // Parse response body
            let responseBody;
            const contentType = response.headers.get('content-type') ?? '';
            if (contentType.includes('application/json')) {
                try {
                    responseBody = await response.json();
                }
                catch {
                    throw new ApiError(`Failed to parse JSON response from ${path}`, response.status);
                }
            }
            else {
                const text = await response.text();
                throw new ApiError(`Non-JSON response from ${path}: ${text.slice(0, 200)}`, response.status, text);
            }
            // Check for HTTP errors
            if (!response.ok) {
                const errorMsg = typeof responseBody === 'object' && responseBody !== null && 'error' in responseBody
                    ? responseBody.error.message
                    : `HTTP ${response.status}`;
                throw new ApiError(errorMsg, response.status, responseBody);
            }
            return responseBody;
        }
        catch (error) {
            if (error instanceof ApiError || error instanceof TimeoutError) {
                throw error;
            }
            if (error instanceof DOMException && error.name === 'AbortError') {
                throw new TimeoutError(`Request to ${path} timed out after ${config.timeoutMs}ms`);
            }
            if (error instanceof TypeError && (error.message.includes('fetch') || error.message.includes('network'))) {
                throw new TimeoutError(`Network error calling ${path}: ${error.message}`);
            }
            throw error;
        }
        finally {
            clearTimeout(timeout);
        }
    }
    return {
        async generatePage(options) {
            return request('POST', '/v1/ai/pages', options);
        },
        async createSubdomain(params) {
            return request('POST', '/v1/subdomains', params);
        },
        async createProduct(params) {
            return request('POST', '/v1/products', params);
        },
        async deployPage(pageId) {
            return request('POST', `/v1/pages/${pageId}/deploy`, {});
        },
    };
}
/**
 * Slugify a business name for use as a subdomain.
 * Rules: 3-63 chars, lowercase, hyphens allowed, no leading/trailing hyphens.
 */
export function slugify(name) {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 63)
        .replace(/-+$/, '') // trim trailing hyphens after slice
        .padEnd(3, '0'); // ensure minimum 3 chars
}
//# sourceMappingURL=biver-client.js.map