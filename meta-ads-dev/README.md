# Meta Ads Dev

Internal Meta Ads operations system — **modular monolith** built on TypeScript + Fastify + PostgreSQL, designed for a 2 vCPU / 7.5 GB RAM server.

> Source documents: `../blueprintadvancemarketing/extracted/{blueprint,PRD,TECHSTACK}.md`

## Status

**Phase 1 — Foundation** (current). Modules 01–09 are scaffolded as placeholders and will be implemented in subsequent phases per the delivery order in `blueprint.md`.

## Quick start

```bash
# 1. Install deps
bun install

# 2. Create database (Postgres must be running on :5432)
PGPASSWORD=postgres createdb -U postgres -h localhost -p 5432 meta_ads_dev

# 3. Apply schema
bun run db:push

# 4. Run API + Worker (two terminals)
bun run dev:api      # http://localhost:3020
bun run dev:worker
```

## Architecture

- **API process** (`src/api/server.ts`) — Fastify on `:3020`, serves dashboard + REST endpoints.
- **Worker process** (`src/worker/index.ts`) — pg-boss consumer for sync, polling, callbacks.
- **Shared modules** under `src/00-foundation/` — auth, config, db, queue, logging, audit, errors, contracts.

## Isolation from `opencrm-app`

- Different folder, different `package.json`, different DB (`meta_ads_dev`), different ports (`:3020`).
- Shares only the local Postgres instance on `:5432` (each app has its own database).
- No Redis dependency (pg-boss is PostgreSQL-native per blueprint constraint).

## Core principles (from `blueprint.md`)

1. Meta Ads is the source of truth for campaign/ad set/ad state.
2. KIE.ai is for image generation/editing only.
3. Video generation goes through a provider-agnostic abstraction.
4. Every provider write has an audit trail.
5. Auth failure halts writes and asks the owner — no auto-refresh shenanigans.
6. Snapshots over repeated live reads.
7. Worker-driven async flow.

## Folder map

```
src/
├── 00-foundation/    # auth, config, db, queue, logging, audit, errors, contracts
├── 01-manage-campaigns/
├── 02-ads-analysis/
├── 03-start-stop-ads/
├── 04-budget-control/
├── 05-kie-image-generator/
├── 06-copywriting-lab/
├── 07-rules-management/
├── 08-video-generator/
├── 09-dashboard-monitoring/
├── api/              # Fastify entrypoint
└── worker/           # pg-boss entrypoint
```
