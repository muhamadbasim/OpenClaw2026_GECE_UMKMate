/**
 * UMKMate Biver Agent — Main Orchestration
 *
 * Full flow: validate → generate page → create subdomain → create product →
 * deploy → check payment → return result.
 * On failure: retry once → fallback to WhatsApp → notify owner.
 */
import type { AgentConfig, AgentResult } from './types.js';
export declare function executeBiverAgent(input: unknown, config: AgentConfig): Promise<AgentResult>;
//# sourceMappingURL=agent.d.ts.map