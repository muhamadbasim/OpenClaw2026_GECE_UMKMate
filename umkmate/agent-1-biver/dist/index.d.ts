/**
 * UMKMate Biver Agent — Entry Point
 *
 * Registers the Biver Agent as an OpenClaw skill/tool.
 * Wires configuration, logging, and the agent execution pipeline.
 */
import type { OpenClawSkill } from './types.js';
export declare function register(): OpenClawSkill;
export { executeBiverAgent } from './agent.js';
export { loadConfig } from './config.js';
export type { AgentResult, BusinessContext, OpenClawSkill } from './types.js';
//# sourceMappingURL=index.d.ts.map