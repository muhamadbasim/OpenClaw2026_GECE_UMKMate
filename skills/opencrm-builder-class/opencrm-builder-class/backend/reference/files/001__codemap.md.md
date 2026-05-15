# Backend Source Reference - codemap.md

Original source path: `apps/backend/codemap.md`
Line count: 14
SHA-256: `6c8d3747333498d3b260ab62ff64679b84d247b866317e76538351c17debeb67`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````md
# apps/backend/

## Responsibility
Backend service for OpenCRM: serves HTTP APIs, auth, realtime/socket endpoints, background workers, and scheduled jobs.

## Design
Bun-based Node runtime using Elysia for routing/plugins, Better Auth for sessions, Prisma + Postgres for persistence, Redis/BullMQ for async work, and Socket.IO for realtime. Entry mode switches by APP_MODE (api/worker/scheduler).

## Flow
Environment is loaded from backend/.env then workspace .env. src/index.ts bootstraps Elysia, installs plugins, mounts API compatibility routes under /api, and exposes workers/schedulers from the same entrypoint depending on mode.

## Integration
Integrates with apps/frontend via CORS/API compatibility routes, with Postgres via Prisma, Redis for queues/realtime, and third-party services such as Xendit and Better Auth.

````
