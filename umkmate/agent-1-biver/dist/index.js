/**
 * UMKMate Biver Agent — Entry Point
 *
 * Registers the Biver Agent as an OpenClaw skill/tool.
 * Wires configuration, logging, and the agent execution pipeline.
 */
import { executeBiverAgent } from './agent.js';
import { loadConfig } from './config.js';
export function register() {
    const config = loadConfig();
    return {
        name: 'biver_agent',
        description: 'Creates a landing page with Doku payment via Biver.id API. ' +
            'Accepts business context, returns LP URL and payment status. ' +
            'Retries once on failure, falls back to WhatsApp link.',
        parameters: {
            type: 'object',
            required: ['business_name', 'product_description', 'price'],
            properties: {
                business_name: {
                    type: 'string',
                    description: 'Name of the UMKM business (1-100 chars)',
                },
                product_description: {
                    type: 'string',
                    description: 'Description of the product/service (1-2000 chars)',
                },
                price: {
                    type: 'number',
                    description: 'Product price in IDR (>= 0)',
                },
                target_audience: {
                    type: 'string',
                    description: 'Target audience description (optional, max 500 chars)',
                },
                photo_url: {
                    type: 'string',
                    description: 'Product photo URL (optional, must be HTTPS)',
                },
                phone_number: {
                    type: 'string',
                    description: 'UMKM owner phone number for WhatsApp fallback/notifications',
                },
            },
        },
        execute: async (input) => {
            return executeBiverAgent(input, config);
        },
    };
}
// ─── Direct execution support ────────────────────────────────────────────────
const isDirectExecution = process.argv[1]?.endsWith('index.js') ?? false;
if (isDirectExecution) {
    const skill = register();
    console.log(`✓ ${skill.name} registered`);
    console.log(`  Description: ${skill.description}`);
    console.log(`  Ready to accept BusinessContext input.`);
}
export { executeBiverAgent } from './agent.js';
export { loadConfig } from './config.js';
//# sourceMappingURL=index.js.map