/**
 * UMKMate Biver Agent — Biver API Client
 *
 * HTTP client for the Biver.id REST API using native fetch.
 * Handles page generation, subdomain creation, product creation, and deployment.
 * Auth via X-API-Key header. 30s timeout per request.
 */
import type { BiverClientConfig, BiverPageResponse, DeployResponse, PageGenOptions, ProductParams, ProductResponse, SubdomainParams, SubdomainResponse } from './types.js';
export interface BiverClient {
    generatePage(options: PageGenOptions): Promise<BiverPageResponse>;
    createSubdomain(params: SubdomainParams): Promise<SubdomainResponse>;
    createProduct(params: ProductParams): Promise<ProductResponse>;
    deployPage(pageId: string): Promise<DeployResponse>;
}
export declare function createBiverClient(config: BiverClientConfig): BiverClient;
/**
 * Slugify a business name for use as a subdomain.
 * Rules: 3-63 chars, lowercase, hyphens allowed, no leading/trailing hyphens.
 */
export declare function slugify(name: string): string;
//# sourceMappingURL=biver-client.d.ts.map