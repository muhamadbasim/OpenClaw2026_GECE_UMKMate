# TOOLS.md - Local Notes

Skills define _how_ tools work. This file is for _your_ specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:

- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras

- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH

- home-server → 192.168.1.100, user: admin

### TTS

- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

Add whatever helps you do your job. This is your cheat sheet.

## Related

- [Agent workspace](/concepts/agent-workspace)

## OpenCRM Builder Class

- Lokasi unzip rapi saat ini: `/home/ubuntu/.openclaw/workspace/skills/opencrm-builder-class/opencrm-builder-class`
- Paket ZIP inbound yang dipakai terakhir: `/home/ubuntu/.openclaw/media/inbound/opencrm-builder-class---fabcf28d-733b-4280-bd93-9f3448bab04e.zip`
- Entrypoint utama analisis: `OPENCLAW.md`
- Manifest mesin/dokumen: `MANIFEST.json`
- Read order utama: `OPENCLAW.md` -> `reference/source/INDEX.md` -> `backend/reference/INDEX.md` -> `frontend/reference/INDEX.md` -> dokumen kontrak domain terkait
- Ini bukan skill OpenClaw biasa; ini builder-class/dokumentasi kontrak untuk me-rebuild aplikasi OpenCRM.
- Guardrail penting: jangan lint/build/test/dev/start/smoke sebelum source-tree parity selesai.
- Workspace target aplikasi hasil generate menurut dokumen: `/home/openclaw/.openclaw/workspace/opencrm-app` (path referensi di dokumen, bukan workspace kita saat ini).
- Port referensi proyek: frontend `3005`, backend API `3010`, socket `3011`, Postgres `5432`, Redis `6379`.
- Dokumen paling penting untuk implementasi:
  - Root/source parity: `reference/source/INDEX.md`
  - Backend exact reference: `backend/reference/INDEX.md`
  - Frontend exact reference: `frontend/reference/INDEX.md`
  - DB snapshot: `database/schema.sql`, `database/ERD.md`, `database/SEED-DATA.md`
  - Auth/API/state/UI: `backend/API-CONTRACTS.md`, `backend/PIPELINE.md`, `backend/SOCKET-EVENTS.md`, `backend/STATE-MACHINES.md`, `frontend/NAVIGATION-SCOPE.md`, `frontend/PAGE-API-MAP.md`, `frontend/UI-REFERENCE.md`
- Implementasi status menurut paket docs:
  - Backend: 37 modul ditandai selesai, 7 queue worker selesai.
  - Frontend: fondasi dan halaman utama ditandai selesai, termasuk sidebar scope OpenCRM.
- GCLAW mode tersedia untuk rootless/public runbook lewat folder `Gclaw/` dan command npm yang sudah didefinisikan di `package.json`.


## Blueprint Advance Marketing

- Lokasi folder rapi: `/home/ubuntu/.openclaw/workspace/blueprintadvancemarketing/`
- Source ZIP: `blueprintadvancemarketing.zip` (17.8 KB)
- README index: `README.md`

### Dokumen utama:
| File | Isi |
|------|-----|
| `blueprint.md` | Arsitektur Meta Ads Dev — modular monolith, folder map, delivery phases, security rules |
| `PRD.md` | Product Requirements — functional/non-functional, milestones, constraints |
| `TECHSTACK.md` | Stack decisions — Fastify, Drizzle, pg-boss, Pino, Vitest, systemd, Caddy |
| `UMKMate_Final_Plan.md` | Hackathon plan — multi-agent UMKMate, demo script, pitch deck, decision logic |

### Meta Ads Dev — Key References:
- Arsitektur: modular monolith, TypeScript + Fastify + PostgreSQL
- Server target: 2 vCPU / 7.5 GB RAM / Node.js 22
- Deployment path: `/opt/meta-ads-dev/app`
- Services: `meta-ads-api.service`, `meta-ads-worker.service`
- Queue: pg-boss (PostgreSQL-based, no Redis initially)
- External APIs: Meta Marketing API, KIE.ai API
- 10 modul internal: foundation, manage-campaigns, ads-analysis, start-stop-ads, budget-control, kie-image-generator, copywriting-lab, rules-management, video-generator, dashboard-monitoring
- Dashboard: Vue-based internal web UI (campaign explorer, creative library, audience manager, workflow explorer, settings)
- Official docs: developers.facebook.com/docs/marketing-api/, docs.kie.ai/

### UMKMate — Key References:
- Orchestrator: OpenClaw AI Agent
- Tools: Biver.id API, Meta Ads MCP (`mcp.facebook.com/ads`), Repliz API (`api.repliz.com/public-json`), Doku MCP (`docs.doku.com/accept-payments/integration-tools/doku-mcp-server`), OpenClaw CRM (opsional)
- Special Track: Doku MCP — monitoring transaksi real-time tanpa login dashboard
- Biaya operasional: ~Rp18.000/bulan (Biver + Repliz) + budget iklan sesuai UMKM
- Demo: 47 detik end-to-end, live terminal log + stopwatch

### UMKMate Agent 1 — Biver Agent (Landing Page + Payment)

- Lokasi workspace: `/home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver/`
- Spec/requirements: `~/.kiro/specs/umkmate-biver-agent/requirements.md`
- Config: `~/.kiro/specs/umkmate-biver-agent/.config.kiro`
- Tool type: OpenClaw skill/tool integration
- Runtime: Node.js 22, TypeScript
- API target: Biver.id REST API (`biver.id/docs`)
- Payment: Doku (QRIS + bank transfer) — native Biver integration
- Input: BusinessContext `{ business_name, product_description, price, target_audience?, photo_url? }`
- Output: AgentResult `{ lp_url, payment_active, doku_merchant_id, status }`
- Error handling: retry 1x (2s delay) → fallback WhatsApp link → notify UMKM via WA
- Audit: file-based log with correlation_id per invocation
- Downstream consumers: Meta Ads MCP (Agent 2), Repliz API (Agent 3), Doku MCP (Agent 4)
- Status: Requirements phase — 9 requirements defined, awaiting design/tasks


## OpenCRM App Spec — Rebuild ke Source Parity

### Lokasi spec & artifact

- **Spec folder:** `~/.kiro/specs/opencrm-app/`
  - `design.md` — gate order, properties P1–P10, error handling matrix, testing strategy
  - `requirements.md` — 22 requirements EARS-style + traceability matrix
  - `tasks.md` — 17 task tree + dependency graph (waves 1–18)
  - `.config.kiro` — workflow design-first
- **Notes folder (artifact wajib):** `~/.kiro/specs/opencrm-app/notes/`
  - `gate-log.md` — entry per gate, status + commands + recovery (append-only)
  - `test-report.md` — Layer 1/2/3 test results (static parity, PBT, smoke)
  - `working-tree-snapshot.md` — daftar file `M`/`??`/`D` pre-reset
  - `docs-read-log.md` — SHA + 1–2 sentence summary per file blueprint dibaca
  - `build-backend.log`, `build-frontend.log`, `static-checks-{lint,backend-tsc,frontend-tsc}.log` — gate 15 output arsip
- **App workspace target:** `$OPENCRM_APP = /home/ubuntu/.openclaw/workspace/opencrm-app`
- **Builder class blueprint:** `$OPENCRM_BUILDER_CLASS = /home/ubuntu/.openclaw/workspace/skills/opencrm-builder-class/opencrm-builder-class`
- **Manifest snapshot:** `2026-05-13` (514 entry: 50 root + 208 frontend + 256 backend)

### Spec workflow commands

- **`progress`** — minta agent laporkan status spec: gate aktif, gate selesai, gate kurang, command yang masih dilarang, langkah berikutnya. (Requirement 18.3)
- **`lanjut`** — minta agent eksekusi gate berikutnya yang belum selesai dan stop sebelum forbidden command. (Requirement 18.4)

### Parity verification

```bash
# Canonical parity check (Layer 1 di gate 14):
node $OPENCRM_BUILDER_CLASS/scripts/check-parity.mjs

# Per-manifest dry-run (verifikasi 514 SHA tanpa nulis file):
cd $OPENCRM_APP
python3 scripts/spec/task61-recreate.py   # 50 root + 4 backend-config + 5 frontend-config = 59 entries
python3 scripts/spec/task62-recreate.py   # 208 frontend entries
python3 scripts/spec/task63-recreate.py   # 256 backend entries

# Per-manifest restore (kalau file drift, append --write):
python3 scripts/spec/task61-recreate.py --write
python3 scripts/spec/task62-recreate.py --write
python3 scripts/spec/task63-recreate.py --write
```

### Spec helpers (di `$OPENCRM_APP/scripts/spec/`)

- `check-write-path.sh` — terima path, exit 1 kalau bukan prefix `$OPENCRM_APP` (Property 1 / Requirement 1.1–1.4)
- `check-forbidden.sh` — block command terlarang (lint/build/test/dev/start/smoke) sebelum gate 4; flip ke allow saat marker `$OPENCRM_APP/.kiro/gate-4-complete` ada (Requirement 6.1, 6.2)
- `task61-recreate.py`, `task62-recreate.py`, `task63-recreate.py` — recreate file dari manifest dengan SHA verification

### Gate marker

- `$OPENCRM_APP/.kiro/gate-4-complete` — empty file, ditulis Task 6.4 saat parity gate close. Membuat `check-forbidden.sh` allow `bun run lint|build|test|dev:*|start:*|./run-*.sh` dst.

### Recovery commands

```bash
# Restore working tree ke pre-parity baseline (sebelum rebuild dimulai):
git -C /home/ubuntu/.openclaw/workspace checkout backup/pre-parity-rebuild

# Hard rollback main ke baseline `cd2dc46`:
git -C /home/ubuntu/.openclaw/workspace checkout main
git -C /home/ubuntu/.openclaw/workspace reset --hard backup/pre-parity-rebuild

# Re-arm gate-4 guardrail (kalau perlu redo parity dari nol):
git -C /home/ubuntu/.openclaw/workspace reset --hard HEAD~1
rm -f /home/ubuntu/.openclaw/workspace/opencrm-app/.kiro/gate-4-complete

# Wipe DB & re-import schema (gate 8 redo):
PGPASSWORD=postgres dropdb -U postgres -h localhost -p 5432 opencrm
PGPASSWORD=postgres createdb -U postgres -h localhost -p 5432 opencrm
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d opencrm \
  -c "CREATE EXTENSION IF NOT EXISTS vector;"
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d opencrm \
  -v ON_ERROR_STOP=1 -f "$OPENCRM_BUILDER_CLASS/database/schema.sql"
cd $OPENCRM_APP && bun run --filter backend db:seed

# Wipe seeded data tapi keep schema (gate 10 redo):
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d opencrm \
  -c "TRUNCATE TABLE ai_model_pricing RESTART IDENTITY;"
cd $OPENCRM_APP && bun run --filter backend db:seed

# Regenerate Prisma client (kalau corrupt):
rm -rf $OPENCRM_APP/apps/backend/src/generated/prisma
cd $OPENCRM_APP && bun install && bun run db:generate
```

### Conflict register (resolved per Requirement 4)

**Both resolved + doc-side fixes APPLIED in doc-sync 2026-05-18.** See `notes/gate-log.md` "Doc-Sync 2026-05-18" entry and `notes/acceptance-review.md` §3 for trail.

- **CR-1** — `apps/backend/src/index.ts` tidak mount `authModule` di `/api/v1`, padahal requirements.md §12.3 (lama) menyebut. **Status:** ✅ doc-side fix APPLIED — `requirements.md` §12.3 di-update + `design.md` §3.3 abbreviated example marked illustrative + `OPENCLAW.md` §12 marked illustrative. Source canonical (Property 3) preserved, HEAD masih `78dc3d3`.
- **CR-2** — `API-CONTRACTS.md` snapshot 2026-04-29 mendaftarkan 5 row `/api/v1/auth/*`, source canonical 2026-05-13 tidak mount. **Status:** ✅ doc-side fix APPLIED option (b) — header note "API v1 Mirror Routes" di `API-CONTRACTS.md` extended dengan eksplisit flag bahwa `authModule` intentionally NOT mounted di `/api/v1`; 5 row tabel di-keep dengan flag illustrative.

### Local environment defaults

- Frontend dev: `:3005` · Backend HTTP: `:3010` · Socket.IO: `:3011` · Postgres: `:5432` · Redis: `:6379`
- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/opencrm`
- `REDIS_URL=redis://localhost:6379`
- pgvector extension: aktif di DB `opencrm` (version 0.6.0)
- Better Auth `trustedOrigins`: `http://localhost:3005`

### Forbidden command guardrail (sebelum gate 4)

Pre-gate-4 (marker `gate-4-complete` belum ada): `bun run lint`, `bunx biome`, `tsc --noEmit`, `bun run build:*`, `vite build`, `bun test`, `bun run test`, `bun run dev:*`, `bun run start:*`, `./run-backend.sh`, `./run-frontend.sh`, browser smoke. Allowed early: read docs, edit per gate aktif, install deps, start Postgres/Redis, schema import (gate 8), `bun run db:generate` (gate 9), seed (gate 10), read-only `find`/`test -f`/`rg`.


## Meta Ads Dev — Implementation (started 2026-05-18)

### Lokasi & isolasi dari opencrm-app

- **Workspace:** `/home/ubuntu/.openclaw/workspace/meta-ads-dev/`
- **Source dokumen:** `/home/ubuntu/.openclaw/workspace/blueprintadvancemarketing/extracted/{blueprint,PRD,TECHSTACK}.md`
- **Database:** `meta_ads_dev` (terpisah dari `opencrm` punya opencrm-app, share Postgres instance `:5432`)
- **Port:** API `:3020`, Worker tidak expose port (queue-driven). **Tidak bentrok** dengan opencrm-app (`:3005/3010/3011`).
- **Tidak pakai Redis** — pg-boss native PostgreSQL (per blueprint TECHSTACK §Background jobs).
- **Tidak pakai workspace `bun install` shared** — `meta-ads-dev/` punya `package.json` sendiri, dependency tree terisolasi.

### Stack final (dari TECHSTACK.md)

| Layer | Pilihan | Versi |
|-------|---------|-------|
| Runtime | Node.js | 22 (server: v24.15.0 OK karena LTS-ish ke atas) |
| Package manager | Bun | 1.3.14 (existing) |
| Language | TypeScript | 5 |
| HTTP framework | Fastify | 4.x |
| Validation | Zod | 3.x |
| ORM | Drizzle | latest |
| Queue | pg-boss | 10.x |
| Logger | Pino | 9.x |
| HTTP client | undici / native fetch | bawaan Node 22 |
| Test | Vitest | latest |
| DB | PostgreSQL | 16 (existing) |

### Struktur folder modular monolith

```
meta-ads-dev/
├── package.json
├── tsconfig.json
├── drizzle.config.ts
├── .env.example
├── .gitignore
├── src/
│   ├── 00-foundation/
│   │   ├── auth/                 # Meta token + KIE key state machine
│   │   ├── config/               # env loader + Zod validation
│   │   ├── db/                   # Drizzle client + schema
│   │   ├── queue/                # pg-boss bootstrap
│   │   ├── logging/              # Pino logger factory
│   │   ├── audit/                # operation_audits writer
│   │   ├── errors/               # error mapper Meta/KIE
│   │   └── contracts/            # shared Zod schemas
│   ├── 01-manage-campaigns/      # placeholder (later phase)
│   ├── 02-ads-analysis/          # placeholder
│   ├── 03-start-stop-ads/        # placeholder
│   ├── 04-budget-control/        # placeholder
│   ├── 05-kie-image-generator/   # placeholder
│   ├── 06-copywriting-lab/       # placeholder
│   ├── 07-rules-management/      # placeholder
│   ├── 08-video-generator/       # placeholder
│   ├── 09-dashboard-monitoring/  # placeholder
│   ├── api/                      # Fastify entrypoint
│   │   └── server.ts
│   └── worker/                   # pg-boss worker entrypoint
│       └── index.ts
├── drizzle/                      # generated migrations
└── tests/
```

### Database tables (initial — per TECHSTACK §Database domain tables awal)

- `meta_connections` — token state per ad account
- `meta_request_logs` — request/response Meta API (audit)
- `meta_campaign_snapshots`, `meta_adset_snapshots`, `meta_ad_snapshots` — hierarchy snapshots
- `meta_insight_snapshots` — insights cache
- `meta_rule_snapshots` — automated rule lifecycle
- `kie_tasks` — image generation task tracker
- `content_assets` — asset registry (image/video, expiry-aware)
- `copy_variants` — copy versioning
- `operation_audits` — generic write audit
- `sync_cursors` — sync state per resource

### Commands (from `meta-ads-dev/`)

```bash
# Dev (run from /home/ubuntu/.openclaw/workspace/meta-ads-dev)
bun install
bun run db:generate    # drizzle-kit generate
bun run db:push        # apply migrations to meta_ads_dev DB
bun run dev:api        # Fastify on :3020
bun run dev:worker     # pg-boss worker
bun run build
bun test
```

### Environment

```bash
# .env (local dev)
NODE_ENV=development
API_PORT=3020
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/meta_ads_dev
LOG_LEVEL=info

# Meta (placeholder until owner provides)
META_APP_ID=
META_APP_SECRET=
META_ACCESS_TOKEN=
META_AD_ACCOUNT_ID=

# KIE.ai (placeholder)
KIE_API_KEY=
KIE_CALLBACK_BASE_URL=
```

### Phase 1 scope (Foundation — what's being implemented now)

Per delivery phases blueprint §Delivery phases:
1. ✅ Project scaffold (package.json, tsconfig, folder structure)
2. ✅ Foundation: config loader + Zod validation
3. ✅ Foundation: Drizzle DB client + schema for 12 core tables
4. ✅ Foundation: Pino logger factory
5. ✅ Foundation: Fastify server skeleton + healthcheck
6. ✅ Foundation: pg-boss queue bootstrap + worker skeleton
7. ✅ Foundation: audit writer + error mapper
8. ✅ Foundation: auth/credential state machine (stub — block-on-failure)

Phase 2+ (Ads Analysis, Start/Stop, Budget, etc.) di-defer ke iterasi berikutnya.


### Meta Ads Dev — Phase 2/3/4 Selesai

API endpoints aktif (saat META_* env vars terisi):

| Endpoint | Method | Module | Body schema |
|----------|--------|--------|-------------|
| `/api/v1/insights/summary` | POST | 02-ads-analysis | `InsightsQuery` (objectId, level, range, compareTo?, refresh?) |
| `/api/v1/insights/rows` | POST | 02-ads-analysis | `InsightsQuery` |
| `/api/v1/delivery/toggle` | POST | 03-start-stop-ads | `ToggleRequest` (level, objectId, desired, reason, actor) |
| `/api/v1/budget/location/:campaignId` | GET | 04-budget-control | — |
| `/api/v1/budget/change` | POST | 04-budget-control | `BudgetChangeRequest` (campaignId, adsetId?, newBudgetMinor, budgetType, reason, actor, force?) |

**Tanpa kredensial:** semua `/api/v1/*` balas `503 credentials_missing` dengan instruction owner harus isi env vars.

**Saat kredensial salah:** auth manager auto-flip `meta_connections.state` ke `invalid`, semua write berikutnya akan ditolak dengan `409 credential_halt` sampai owner re-provide kredensial (per blueprint §Security/auth rules).

**Audit lengkap per write:** `meta_request_logs` (HTTP-level dengan fbtrace_id) + `operation_audits` (business-level dengan reason + diff + outcome).

**Test commands cepat:**

```bash
# Healthcheck
curl http://localhost:3020/health

# Toggle (akan minta kredensial valid)
curl -X POST http://localhost:3020/api/v1/delivery/toggle \
  -H "content-type: application/json" \
  -d '{"level":"campaign","objectId":"<META_CAMPAIGN_ID>","desired":"PAUSED","reason":"test pause","actor":"operator:basim"}'

# Insights summary dengan compare window
curl -X POST http://localhost:3020/api/v1/insights/summary \
  -H "content-type: application/json" \
  -d '{
    "objectId":"<META_CAMPAIGN_ID>",
    "level":"campaign",
    "range":{"since":"2026-01-08","until":"2026-01-14"},
    "compareTo":{"since":"2026-01-01","until":"2026-01-07"}
  }'

# Budget detect location
curl http://localhost:3020/api/v1/budget/location/<META_CAMPAIGN_ID>

# Budget change (akan kena bounded-delta guard kalau >3x)
curl -X POST http://localhost:3020/api/v1/budget/change \
  -H "content-type: application/json" \
  -d '{"campaignId":"<META_CAMPAIGN_ID>","newBudgetMinor":150000,"reason":"scale up after CTR 2.3%","actor":"operator:basim"}'
```


### Meta Ads Dev — All 10 Phases Done (final 2026-05-18)

**Schema:** 16 tables — 12 awal + `rule_drafts`, `audiences`, `briefs`, `video_tasks`.

**API endpoints (30+) by module:**

Foundation:
- `GET /` — service info
- `GET /health` — DB + capabilities (`meta`/`kie` flags)
- `GET /api/v1/monitoring/summary` — JSON counts dari snapshot tables

Phase 1 Manage Campaigns (need Meta creds):
- `POST /api/v1/campaigns` — create campaign (default PAUSED)
- `POST /api/v1/adsets` — create ad set
- `POST /api/v1/ads` — create ad
- `POST /api/v1/campaigns/sync` — pull hierarchy snapshot

Phase 2 Ads Analysis (need Meta creds):
- `POST /api/v1/insights/summary` — dengan optional compare window
- `POST /api/v1/insights/rows` — raw rows + cached flag

Phase 3 Start/Stop (need Meta creds):
- `POST /api/v1/delivery/toggle` — pause/unpause + parent blocker detection

Phase 4 Budget Control (need Meta creds):
- `GET /api/v1/budget/location/:campaignId` — detect CBO vs ad set
- `POST /api/v1/budget/change` — change budget (bounded-delta + stale guard)

Phase 5 KIE Image (need KIE creds):
- `POST /api/v1/kie/tasks` — submit image gen
- `GET /api/v1/kie/tasks` — list
- `GET /api/v1/kie/tasks/:externalId/poll` — poll status
- `POST /api/v1/kie/callback` — KIE webhook receiver

Phase 6 Copywriting (no creds needed):
- `POST /api/v1/copy/briefs` — upsert brief
- `GET /api/v1/copy/briefs/:id` — get brief
- `GET /api/v1/copy/briefs/:id/variants` — list variants
- `POST /api/v1/copy/generate` — generate N variants from brief
- `POST /api/v1/copy/review` — rubric score arbitrary draft

Phase 7 Rules Management (no creds needed):
- `GET /api/v1/rules` — list
- `GET /api/v1/rules/:id` — get
- `POST /api/v1/rules` — create draft
- `PATCH /api/v1/rules` — update (auto version increment)
- `POST /api/v1/rules/state` — change state with reason
- `DELETE /api/v1/rules/:id` — delete

Phase 8 Video Gen (no creds needed, stub provider default):
- `POST /api/v1/video/tasks` — submit video gen
- `GET /api/v1/video/tasks` — list
- `GET /api/v1/video/tasks/:id/poll` — poll status

Phase 9 Dashboard (HTML, mobile-friendly):
- `GET /dashboard` — overview cards
- `GET /dashboard/campaigns` — campaign explorer
- `GET /dashboard/rules` — rule list with readable logic
- `GET /dashboard/assets` — creative library
- `GET /dashboard/audit` — last 50 audit entries
- `GET /dashboard/settings` — credential state + env hints

**Sample curls (no Meta/KIE needed):**

```bash
# Create brief + generate copy
curl -X POST http://localhost:3020/api/v1/copy/briefs \
  -H "content-type: application/json" \
  -d '{"id":"my-brief","productName":"X","audience":"Y","valueProps":["a","b","c"]}'

curl -X POST http://localhost:3020/api/v1/copy/generate \
  -H "content-type: application/json" -d '{"briefId":"my-brief","count":3}'

# Score a copy draft
curl -X POST http://localhost:3020/api/v1/copy/review \
  -H "content-type: application/json" \
  -d '{"draft":{"headline":"Hemat waktu","primaryText":"...","callToAction":"Coba sekarang"}}'

# Create rule
curl -X POST http://localhost:3020/api/v1/rules \
  -H "content-type: application/json" \
  -d '{"name":"low-ctr-pause","evaluationSpec":{"conditions":[{"metric":"ctr","operator":"lt","value":0.5,"window":"last_7d"}]},"executionSpec":{"action":"pause_ad"}}'

# Submit stub video task
curl -X POST http://localhost:3020/api/v1/video/tasks \
  -H "content-type: application/json" -d '{"prompt":"a video about coffee","aspectRatio":"9:16"}'

# Monitoring
curl http://localhost:3020/api/v1/monitoring/summary

# Open dashboard in browser
xdg-open http://localhost:3020/dashboard
```

**Test summary:** 55/55 pass across 8 test files. Build clean. Live verified pada `:3020` dengan no-creds path (copy/rules/video/dashboard) dan dengan fake-creds path sebelumnya untuk Meta error pipeline (auth halt + audit + state flip).
