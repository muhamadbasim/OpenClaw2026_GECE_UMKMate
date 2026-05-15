# UMKMate — Agent 1: Biver Landing Page + Payment

## Overview

Agent 1 (Biver Agent) is the first tool in the UMKMate multi-agent system. It receives parsed business context from the OpenClaw Orchestrator and uses the Biver.id API to generate and publish a landing page with embedded Doku payment (QRIS + bank transfer).

**Key capabilities:**
- AI-powered landing page generation via Biver.id
- Subdomain publishing at `{slug}.lp.biver.id`
- Doku payment activation (QRIS + bank transfer)
- Retry logic (1 retry on 5xx/429/timeout, 2s delay)
- WhatsApp fallback URL when API fails
- WhatsApp notification to UMKM owner on failure
- Audit logging with correlation ID per invocation

## Architecture

```
Orchestrator → Biver Agent → Biver.id API → Landing Page + Doku Payment
                    ↓ (on failure)
              Retry → Fallback (WhatsApp link) → Notify owner
```

**Module structure:**
```
src/
├── index.ts          # Entry point — OpenClaw skill registration
├── agent.ts          # Main orchestration logic
├── validator.ts      # Zod-based input validation
├── biver-client.ts   # Biver.id API client (native fetch)
├── retry-handler.ts  # Retry logic (1 retry, 2s delay)
├── fallback.ts       # WhatsApp fallback URL generator
├── notifier.ts       # WhatsApp notification sender
├── logger.ts         # Pino-based audit logger (JSON lines)
├── types.ts          # TypeScript interfaces
└── config.ts         # Environment-based configuration
```

## Setup

### Prerequisites

- Node.js 22+
- Biver.id API key
- (Optional) WhatsApp Business API token for notifications

### Installation

```bash
npm install
```

### Build

```bash
npm run build
```

### Type Check

```bash
npm run typecheck
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `BIVER_API_KEY` | Yes | — | Biver.id API key for authentication |
| `BIVER_BASE_URL` | No | `https://api.biver.id` | Biver API base URL |
| `BIVER_TIMEOUT_MS` | No | `30000` | API request timeout in ms |
| `WHATSAPP_API_URL` | No | `https://graph.facebook.com/v18.0` | WhatsApp Business API URL |
| `WHATSAPP_API_TOKEN` | No | — | WhatsApp API bearer token |
| `WHATSAPP_TIMEOUT_MS` | No | `5000` | WhatsApp notification timeout in ms |
| `AUDIT_LOG_PATH` | No | `./logs/audit.jsonl` | Path for audit log file |
| `LOG_LEVEL` | No | `info` | Log level: debug, info, warn, error |
| `RETRY_MAX_RETRIES` | No | `1` | Max retry attempts |
| `RETRY_DELAY_MS` | No | `2000` | Delay between retries in ms |

### Example `.env`

```env
BIVER_API_KEY=bvr_live_xxxxxxxxxxxx
BIVER_BASE_URL=https://api.biver.id
AUDIT_LOG_PATH=./logs/audit.jsonl
LOG_LEVEL=info
WHATSAPP_API_TOKEN=EAAxxxxxxx
```

## Usage

### As an OpenClaw Skill

```typescript
import { register } from '@umkmate/agent-1-biver';

const skill = register();

// The orchestrator calls execute with BusinessContext
const result = await skill.execute({
  business_name: 'Warung Makan Bu Siti',
  product_description: 'Nasi goreng spesial dengan telur dan ayam',
  price: 25000,
  target_audience: 'Mahasiswa dan pekerja kantoran',
  photo_url: 'https://example.com/nasi-goreng.jpg',
  phone_number: '6281234567890',
});

console.log(result);
// {
//   lp_url: 'warung-makan-bu-siti.lp.biver.id',
//   payment_active: true,
//   doku_merchant_id: 'doku_merchant_abc123',
//   status: 'success'
// }
```

### Direct Execution

```bash
npm run build
node dist/index.js
```

## Input Schema (BusinessContext)

```typescript
interface BusinessContext {
  business_name: string;        // Required, 1-100 chars
  product_description: string;  // Required, 1-2000 chars
  price: number;                // Required, >= 0
  target_audience?: string;     // Optional, max 500 chars
  photo_url?: string;           // Optional, must be HTTPS URL
  phone_number?: string;        // Optional, for WhatsApp fallback
}
```

## Output Schema (AgentResult)

```typescript
interface AgentResult {
  lp_url: string;                              // biver.id URL or wa.me fallback
  payment_active: boolean;                     // true if Doku activated
  doku_merchant_id: string | null;             // Merchant ID or null
  status: 'success' | 'partial' | 'fallback'; // Outcome status
}
```

**Status values:**
- `success` — Landing page created + Doku payment activated
- `partial` — Landing page created but payment activation failed
- `fallback` — API failed after retry, using WhatsApp link

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Invalid input | Throws immediately with field-level errors |
| API timeout (30s) | Retry once after 2s |
| HTTP 5xx | Retry once after 2s |
| HTTP 429 (rate limit) | Retry once after 2s |
| HTTP 4xx (not 429) | No retry, proceed to fallback |
| Non-JSON response | Treat as failure, retry once |
| Payment activation fails | Return partial result (LP URL preserved) |
| All retries exhausted | Generate WhatsApp fallback URL |
| WhatsApp notification fails | Log error, continue (non-blocking) |

## Audit Logging

All operations are logged as JSON lines to the configured file path. Each invocation gets a unique `correlation_id` for tracing.

```jsonl
{"correlation_id":"abc-123","timestamp":"2024-01-01T00:00:00.000Z","level":"info","event":"api_request","data":{"endpoint":"POST /v1/ai/pages","payload":{...}}}
{"correlation_id":"abc-123","timestamp":"2024-01-01T00:00:01.000Z","level":"info","event":"api_response","data":{"statusCode":200,"body":{...}}}
{"correlation_id":"abc-123","timestamp":"2024-01-01T00:00:01.500Z","level":"info","event":"agent_result","data":{"lp_url":"...","status":"success"}}
```

Sensitive data (API keys, tokens) is automatically redacted from logs.

## Tech Stack

- **Runtime:** Node.js 22, TypeScript (ES2022, NodeNext)
- **HTTP:** Native `fetch` (no axios/undici)
- **Validation:** Zod 3.23
- **Logging:** Pino 9.5 + pino-pretty
- **API:** Biver.id REST API
- **Payment:** Doku (QRIS + bank transfer) via Biver native integration

## Spec Location

Requirements and design documents: `~/.kiro/specs/umkmate-biver-agent/`
