# OpenCRM Documentation Index

This folder is optimized for OpenClaw or any AI agent that needs to rebuild OpenCRM from documentation with minimum source-code reverse engineering.

## Start Here

| File | Use |
|---|---|
| `OPENCLAW.md` | AI entrypoint: read order, source-of-truth matrix, pitfalls |
| `STUDENT-PROTOCOL.md` | low-effort student flow: `lanjut` and `progress` |
| `AUTH-PARITY.md` | Better Auth login/register/session parity contract |
| `SOURCE-REFERENCE.md` | split source reference pack; canonical snippets without full source dump |
| `REBUILD-FROM-SCRATCH.md` | implementation sequence from empty repo to parity |
| `SOURCE-TREE-PARITY.md` | required folder/file gate before lint/build/dev/test |
| `TOOLS.md` | workspace paths plus PostgreSQL/Redis connection commands |
| `MANIFEST.json` | machine-readable doc inventory |

Recommended first command for an AI agent:

```bash
cat OPENCLAW.md
```

## Required First

Before rebuild or smoke test, install Git, Node.js 20+ with npm/npx, Bun 1.1+, PostgreSQL 15+ with pgvector, PostgreSQL client tools, and Redis 7+. Docker is recommended for local infra.

Keep generated app code in `/home/openclaw/.openclaw/workspace/opencrm-app`; keep this builder class as docs/contracts only.

After install/env setup, create the database, enable pgvector, import `database/schema.sql`, and verify PostgreSQL/Redis access using `TOOLS.md`.

## Guardrail

Do not run `lint`, `build`, `test`, `dev`, `start`, `run-backend.sh`, `run-frontend.sh`, or browser smoke tests until the ordered gates in `OPENCLAW.md` and `REBUILD-FROM-SCRATCH.md` are complete.

Extra hard rule for this class: create the source tree first. `SOURCE-TREE-PARITY.md` must pass before any lint/build/dev/test command.

Auth hard rule: login and register must use Better Auth root endpoints from `AUTH-PARITY.md` and must persist/read user context through Better Auth cookies plus `scalechat_*` localStorage/cookies.

Source reference rule: use split `SOURCE-REFERENCE.md` files for implementation shape. They provide per-folder canonical snippets without exposing the full source repo.

## Screenshot Sidebar Scope

Frontend evaluation focuses on the screenshot menu only. Read `frontend/NAVIGATION-SCOPE.md` before implementing `Sidebar.tsx`, `BottomNav.tsx`, `_app.tsx`, or `opencrm-navigation.ts`.

Visible sidebar menu:

- Dashboard
- Inbox
- Handover
- Orders
- Pelanggan
- Products
- Broadcast
- Workflow
- AI Agents
- AI Playground
- Knowledge Base
- Settings

Do not show these in sidebar: Metrics, Analytics, Developers, Apps, Integration, Help, Pipeline.

## Critical Contracts

| Area | File |
|---|---|
| Product requirements | `PRD.md` |
| Tech stack | `TECHSTACK.md` |
| Global decisions | `MEMORY.md` |
| Local setup | `SETUP.md` |
| Integrations | `INTEGRATIONS.md` |
| Tool connections | `TOOLS.md` |
| Auth/login/register parity | `AUTH-PARITY.md` |
| Split source references | `SOURCE-REFERENCE.md` and folder-level `SOURCE-REFERENCE.md` files |
| Shared FE/BE types | `shared/TYPES.md` |
| Database schema | `database/schema.sql` |
| Database ERD | `database/ERD.md` |
| Seed data | `database/SEED-DATA.md` |
| Backend API routes | `backend/API-CONTRACTS.md` |
| Backend pipeline | `backend/PIPELINE.md` |
| Socket.IO events | `backend/SOCKET-EVENTS.md` |
| State machines | `backend/STATE-MACHINES.md` |
| Frontend page/API wiring | `frontend/PAGE-API-MAP.md` |
| Frontend visual reference | `frontend/UI-REFERENCE.md` |
| Frontend screenshot navigation scope | `frontend/NAVIGATION-SCOPE.md` |

## Current Docs Tree

```text

  README.md
  blueprint.md
  OPENCLAW.md
  STUDENT-PROTOCOL.md
  AUTH-PARITY.md
  SOURCE-REFERENCE.md
  REBUILD-FROM-SCRATCH.md
  SOURCE-TREE-PARITY.md
  TOOLS.md
  MANIFEST.json
  PRD.md
  TECHSTACK.md
  MEMORY.md
  SETUP.md
  INTEGRATIONS.md
  backend/
    SOURCE-REFERENCE.md
    blueprint.md
    modules/
      SOURCE-REFERENCE.md
      blueprint.md
    STRUCTURE.md
    IMPLEMENTATION-STATUS.md
    MEMORY.md
    API-CONTRACTS.md
    PIPELINE.md
    SOCKET-EVENTS.md
    STATE-MACHINES.md
  database/
    SOURCE-REFERENCE.md
    blueprint.md
    PRD.md
    MEMORY.md
    schema.sql
    ERD.md
    SEED-DATA.md
  frontend/
    SOURCE-REFERENCE.md
    blueprint.md
    STRUCTURE.md
    IMPLEMENTATION-STATUS.md
    MEMORY.md
    PRD.md
    NAVIGATION-SCOPE.md
    UI-REFERENCE.md
    PAGE-API-MAP.md
    components/
    hooks/
    lib/
    routes/
    types/
  shared/
    SOURCE-REFERENCE.md
    blueprint.md
    TYPES.md
```

## Fast Read Paths

| Goal | Read |
|---|---|
| Rebuild everything | `OPENCLAW.md` -> `SOURCE-REFERENCE.md` -> `REBUILD-FROM-SCRATCH.md` -> `TOOLS.md` -> `MANIFEST.json` |
| Implement backend | `backend/SOURCE-REFERENCE.md` -> `backend/blueprint.md` -> `backend/API-CONTRACTS.md` -> `backend/PIPELINE.md` -> `backend/STATE-MACHINES.md` |
| Implement auth | `AUTH-PARITY.md` -> `backend/modules/auth/blueprint.md` -> `frontend/routes/login/blueprint.md` -> `frontend/routes/register/blueprint.md` |
| Implement frontend | `frontend/SOURCE-REFERENCE.md` -> `frontend/NAVIGATION-SCOPE.md` -> `AUTH-PARITY.md` -> `frontend/blueprint.md` -> `frontend/UI-REFERENCE.md` -> `frontend/PAGE-API-MAP.md` -> `shared/TYPES.md` |
| Implement database | `database/schema.sql` -> `database/ERD.md` -> `database/SEED-DATA.md` |
| Implement realtime | `backend/SOCKET-EVENTS.md` -> `backend/PIPELINE.md` -> `frontend/PAGE-API-MAP.md` |
| Setup integrations | `INTEGRATIONS.md` -> `.env.example` -> `apps/backend/.env.example` -> `apps/frontend/.env.example` |

## Rebuild Acceptance

An implementation is not done until it matches:

- all tables and relationships from `database/schema.sql` and `database/ERD.md`
- all REST routes from `backend/API-CONTRACTS.md`
- all Socket.IO rooms/events from `backend/SOCKET-EVENTS.md`
- all state transitions from `backend/STATE-MACHINES.md`
- all frontend page wiring from `frontend/PAGE-API-MAP.md`
- visual shell/reference from `frontend/UI-REFERENCE.md`
- screenshot sidebar scope from `frontend/NAVIGATION-SCOPE.md`
- login/register/session parity from `AUTH-PARITY.md`
- canonical implementation shape from split `SOURCE-REFERENCE.md` files

## Known Gaps To Preserve As Notes

- Instagram module exists but is not mounted in the current API contract.
- Xendit env/schema compatibility exists, but current mounted commerce payment flow is Pakasir-first.
- Socket.IO auth and some frontend-expected events are documented as current gaps in `backend/SOCKET-EVENTS.md`.
