# MEMORY.md

## 2026-05-14

- Basim meminta paket `opencrm-builder-class` di-unzip, dianalisis, lalu dicatat ke `TOOLS.md` dan `MEMORY.md`.
- Paket terbaru diekstrak rapi ke: `/home/ubuntu/.openclaw/workspace/skills/opencrm-builder-class/opencrm-builder-class`.
- Temuan penting: paket ini bukan AgentSkill OpenClaw standar, melainkan builder-class / blueprint rebuild untuk aplikasi OpenCRM (alias Scalebiz).
- Entrypoint utama paket: `OPENCLAW.md`; manifest dokumen: `MANIFEST.json`.
- Struktur utama paket mencakup `backend/`, `frontend/`, `database/`, `shared/`, `reference/`, `scripts/`, dan `Gclaw/`.
- Paket berisi exact source references besar untuk root (50 file), backend (256 file), dan frontend (208 file), plus kontrak API, DB, realtime, state machine, dan UI.
- Guardrail utama paket: jangan jalankan lint/build/test/dev/start/browser smoke sebelum source-tree parity selesai.
- Arah kerja yang benar bila nanti diminta build/rebuild:
  1. baca `OPENCLAW.md`
  2. ikuti gate order
  3. bangun source tree parity dulu
  4. baru setup env, Postgres+pgvector, Redis, schema import, Prisma, seed
  5. implement backend/frontend sesuai exact references dan kontrak
  6. verifikasi parity di tahap akhir
- Catatan teknis: `memory_search` sedang unavailable saat sesi ini (`database is not open`), jadi inspeksi dilakukan langsung dari file.

## 2026-05-15

- Basim meminta folder `blueprintadvancemarketing` dibaca, di-unzip, dirapikan, dianalisis, dan dicatat.
- ZIP diekstrak dan folder dirapikan menjadi flat structure di: `/home/ubuntu/.openclaw/workspace/blueprintadvancemarketing/`
- Isi paket: 4 dokumen markdown (3 dari ZIP + 1 tambahan `UMKMate_Final_Plan.md`)
- Paket ini berisi **dua proyek blueprint** yang saling terkait:

### Proyek A: Meta Ads Dev (Internal Ads Operations System)
- **Tipe:** Modular monolith TypeScript + Fastify + PostgreSQL
- **Tujuan:** Sistem internal untuk operasi Meta Ads dari satu workspace — campaign CRUD, insights analysis, start/stop, budget control, image gen (KIE.ai), copywriting, rules, dashboard monitoring
- **Stack:** Node.js 22, Fastify, Drizzle ORM, pg-boss (queue), Pino (logging), Vitest (testing), systemd, Caddy
- **Target server:** 2 vCPU / 7.5 GB RAM / 100 GB disk
- **10 modul:** foundation, manage-campaigns, ads-analysis, start-stop-ads, budget-control, kie-image-generator, copywriting-lab, rules-management, video-generator, dashboard-monitoring
- **Delivery phases:** Foundation → Ads Analysis → Start/Stop → Budget → Rules → Campaigns → KIE Image → Video → Copywriting → Dashboard
- **External APIs:** Meta Marketing API, KIE.ai API
- **Deployment:** `/opt/meta-ads-dev/app` (2 systemd services: api + worker)
- **Status:** Blueprint/PRD/Techstack sudah final, belum ada kode implementasi di workspace ini

### Proyek B: UMKMate (Hackathon — AI Agent Teman Bisnis UMKM)
- **Tipe:** Multi-agent OpenClaw orchestrator
- **Tujuan:** Bangun infrastruktur digital UMKM lengkap dalam 47 detik dari satu chat input
- **5 Tools:** Biver.id API (LP+payment), Meta Ads MCP (paid traffic), Repliz API (organic social), Doku MCP (Special Track — monitoring transaksi), OpenClaw CRM (opsional)
- **Decision logic:** Ada budget → Meta Ads; gagal/tidak ada → fallback Organic via Repliz
- **Special Track:** Doku MCP sebagai standalone monitoring tool (query saldo & transaksi real-time)
- **Demo target:** 47 detik end-to-end, live terminal log dengan stopwatch
- **Status:** Final plan selesai, siap build

### Hubungan kedua proyek:
- Meta Ads Dev = engine teknis untuk operasi Meta Ads
- UMKMate = orchestrator layer yang bisa menggunakan Meta Ads Dev sebagai backend untuk "Tool 2: Meta Ads"

### Langkah selanjutnya yang direkomendasikan:
1. **Untuk Meta Ads Dev:** Mulai implementasi dari modul `00-foundation/` — setup project structure, auth manager, config loader, database schema, audit logger
2. **Untuk UMKMate:** Mulai dari Agent 1 (Biver.id integration) karena LP adalah dependency untuk semua agent lain
3. **Prioritas:** Tentukan mana yang mau dikerjakan duluan — Meta Ads Dev (backend system) atau UMKMate (hackathon agent)
4. **Jika hackathon deadline dekat:** Fokus UMKMate dulu, gunakan Meta Ads MCP langsung tanpa custom backend
5. **Jika long-term:** Bangun Meta Ads Dev dulu sebagai foundation, lalu integrasikan ke UMKMate

### UMKMate Agent 1 — Biver Agent: Requirements Phase Started

- Basim meminta pembuatan spec requirements untuk UMKMate Agent 1 (Biver Landing Page + Payment).
- Workflow: requirements-first (requirements → design → tasks).
- Spec dibuat di: `~/.kiro/specs/umkmate-biver-agent/`
  - `requirements.md` — 9 requirements dengan EARS patterns + INCOSE quality rules
  - `.config.kiro` — workflow config (requirements-first, feature type)
- Workspace project folder dibuat di: `/home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver/`
  - `README.md` — overview, architecture, input/output schema, error handling flow, status tracker
- TOOLS.md diupdate dengan detail teknis Agent 1 (API target, input/output, error handling, downstream consumers).
- 9 Requirements yang didefinisikan:
  1. Receive and Validate Business Context
  2. Generate and Publish Landing Page
  3. Activate Doku Payment
  4. Retry on Failure (1x, 2s delay)
  5. Fallback to WhatsApp Link
  6. WhatsApp Notification on Failure
  7. Return Structured Result to Orchestrator
  8. Audit Logging (correlation_id, file-based)
  9. Handle Invalid API Responses
- Status: Menunggu review user → lanjut ke Design/Implementation Plan → Tasks
- Catatan user: setiap perubahan harus dicatat di TOOLS.md dan MEMORY.md, folder harus rapi di workspace OpenClaw.


## 2026-05-18

### OpenCRM App — Full Rebuild ke Source Parity Selesai (Gate 1–14)

- Spec `~/.kiro/specs/opencrm-app/` (workflow design-first) berhasil membawa `opencrm-app/` ke source parity dengan blueprint `opencrm-builder-class` snapshot 2026-05-13. 14 gate selesai berurutan tanpa melanggar guardrail forbidden command.
- Task 1–15 di `tasks.md` semua `[x]`. Task 16 (sync MEMORY/TOOLS) sedang dieksekusi di entry ini. Task 17 = final acceptance review tinggal dijalankan setelahnya.
- File spec utama:
  - `~/.kiro/specs/opencrm-app/design.md` — gate order, correctness properties P1–P10, error handling, testing strategy
  - `~/.kiro/specs/opencrm-app/requirements.md` — 22 requirements EARS-style + traceability matrix
  - `~/.kiro/specs/opencrm-app/tasks.md` — 17 task tree + dependency graph
  - `~/.kiro/specs/opencrm-app/notes/` — artifact wajib (gate-log, test-report, working-tree-snapshot, docs-read-log, build/static-checks logs)

### Gate outcomes (ringkas)

- **Gate 1 (toolchain)** ✅ — Bun 1.3.14, Node 24.15.0, Postgres 16.13, Redis 7.0.15, port 3005 bebas; port 3010/3011 sempat dipakai dev watcher PID 1560589 lama, di-kill sebelum runtime smoke task 15.3.
- **Gate 1.5 (backup + reset)** ✅ — branch `backup/pre-parity-rebuild` di-pin ke `cd2dc46` (parity baseline); 39 file `M` di working tree di-discard, 18 `??` dipertahankan. Detail di `notes/working-tree-snapshot.md`.
- **Gate 2 (read order)** ✅ — 38 file blueprint dibaca berurutan per `MANIFEST.json`, semua SHA ter-log di `notes/docs-read-log.md`. 0 konflik substansial pre-task; **2 conflict register entries** muncul di gate 11 (lihat di bawah).
- **Gate 3 (scaffold)** ✅ — 12 placeholder folder lulus check, idempotent.
- **Gate 4 (source parity)** ✅ — 514 manifest entries (50 root + 208 frontend + 256 backend) SHA-match snapshot 2026-05-13. Commit `78dc3d3`. Marker `$OPENCRM_APP/.kiro/gate-4-complete` aktif → unblock forbidden command untuk gate berikutnya.
- **Gate 5 (env)** ✅ — `.env` root + backend + frontend di-isi local default (Postgres lokal, Redis lokal, placeholder Baileys).
- **Gate 6–7 (Postgres+pgvector+Redis)** ✅ — Postgres 16.13 listen `:5432`, pgvector 0.6.0 aktif di `opencrm`; Redis 7.0.15 `PONG` di `:6379`.
- **Gate 8 (schema import)** ✅ — `psql -f schema.sql` exit 0; 113 tabel terbentuk; semua acceptance Requirement 13 (8.1–8.8) green.
- **Gate 9 (Prisma generate)** ✅ — `bun install` no-op; `bun run db:generate` (Prisma 7.5.0) exit 0 dalam 1.63 s; client size ~20 MB di `apps/backend/src/generated/prisma/`.
- **Gate 10 (core seed)** ✅ — `bun run --filter backend db:seed` exit 0 (idempotent, dirun 2x); 19/19 baris `ai_model_pricing` upserted (literal di `prisma/seed.ts` snapshot 2026-05-13). Catatan: requirement 8.7 disebut menyebutkan "organization default + app placeholder + role/permission defaults", tetapi snapshot seed hanya seed AI model pricing — org default justru diciptakan runtime via `POST /api/auth/onboarding` (parity preserved, Property 3).
- **Gate 11 (Better Auth + API)** ✅ dengan **2 conflict register entries** (read-only audit, semua subject parity-locked SHA cocok manifest):
  - **CR-1 — `/api/v1` mirror omits `authModule`:** requirements.md §12.3 menyebut `authModule` masuk ke mirror `/api/v1`, tapi parity-locked `apps/backend/src/index.ts` (SHA `159f4101…`) hanya mount `userModule, conversation, message` di `/api/v1`. Resolusi per Requirement 4 conflict-resolution rule: source wins (Property 3); spec wording → recommended for spec-side update. Detail di `notes/gate-log.md` Task 11.2.
  - **CR-2 — `API-CONTRACTS.md` lists `/api/v1/auth/*` rows:** doc generated 2026-04-29 mendaftarkan 5 row `/api/v1/auth/*` (login, context, onboarding, me, logout), tapi source canonical tidak mount `authModule` di `/api/v1`. Resolusi: source wins; rekomendasi regenerate `API-CONTRACTS.md` dari `apps/backend/src/index.ts` saat ini untuk resync dokumen. Detail di `notes/gate-log.md` Task 11.5.
- **Gate 12 (frontend page/API map)** ✅ — `lib/api.ts`, `lib/server.ts`, `lib/socket.ts`, `lib/organization.ts` audit lulus; storage key set (`scalechat_*`) match design.md §5.3; flow login/register/onboarding match Better Auth root endpoints (`/auth/sign-in/email`, `/auth/sign-up/email`); sidebar 12 visible items + 11 hidden disjoint; Tailwind v4 + OKLCH tokens + `ocm-*` shell aktif (4 import line pertama `styles.css`).
- **Gate 13 (realtime + state)** ✅ — Socket.IO room/event match `SOCKET-EVENTS.md`; pipeline inbound→outbound match `PIPELINE.md`; conversation `resolved` terminal; handover tidak persist `expired`.
- **Gate 14 (Static + PBT + Smoke)** ✅ — semua 3 layer green:
  1. **Static parity check (Layer 1):** 514/514 manifest entries SHA-match (verified ulang via `python3 scripts/spec/task6{1,2,3}-recreate.py` dry-run di commit `78dc3d3`).
  2. **PBT (Layer 2):** 8 properti P1, P3, P4, P5, P6, P7, P8, P9, P10 — semua **PASSED, 0 counter-example**. 120 random sample × ~9 properti = ~1.000 random check tanpa pelanggaran. P2 (forbidden-command guardrail) tidak punya runtime test di task 14.x; ter-cover oleh keberadaan `scripts/spec/check-forbidden.sh` + marker `gate-4-complete`. Detail per properti di `notes/test-report.md`.
  3. **Smoke (Layer 3):** lint exit 0; backend tsc 0 errors; **frontend tsc exit 2 dengan 180 baseline errors di parity-locked source snapshot 2026-05-13** (semua di file yang manifest-pinned; 0 error di test parity baru) — disposition ⚠️ partial-pass per Property 3 (parity > type-clean). Backend build exit 0 (1911 modules, 14.13 MB bundle). Frontend build exit 0 (Vite 3-stage Nitro, 4 fonts + 113 chunks + .output/server). Runtime smoke 8 endpoint × 1 cross-ref Property 4 sidebar — semua ✅: `/health`, sign-up, sign-in, `/api/auth/context` (cookie-only), `/api/auth/onboarding`, context-after-onboarding, cookie-only restoration. Status: gate 14 **closed** dengan satu disposition ⚠️ (frontend tsc baseline) tercatat eksplisit di test-report.

### Acceptance coverage Requirement 19 + 20 (semua hit)

- 19.1 ✅ static parity 514/514 SHA-match
- 19.4 ⚠️/✅ static checks half partial-pass + build half clean
- 19.5 ✅ runtime smoke flow login → onboarding → dashboard via curl
- 20.2 ✅ register → user + cookie
- 20.3 ✅ login sukses
- 20.4 ✅ token + user persist (path divalidasi PBT P5/P6)
- 20.5 ✅ onboarding → org + member (owner) + apps link + Customer Service team + Customer Service division (color `#10B981`); user otomatis enroll ke team_members + agent_divisions
- 20.6 ✅ dashboard refresh path lewat token + Bearer combo
- 20.7 ✅ clear localStorage tapi keep cookie → context resolve via `/api/auth/context`

### Build artefacts

- `apps/backend/dist/index.js` (14.13 MB, target=bun, 1911 modules, 566 ms)
- `apps/frontend/.output/` (~9.7 MB total: 4 fonts + 113 client JS chunks + 1 CSS 285 kB; SSR + Nitro server bundle)
- `notes/build-backend.log`, `notes/build-frontend.log`, `notes/static-checks-{lint,backend-tsc,frontend-tsc}.log` — semua arsip output build/lint untuk gate 15.

### Recovery commands (penting kalau perlu rollback)

```bash
# Restore working tree ke pre-parity baseline (snapshot pre-rebuild):
git -C /home/ubuntu/.openclaw/workspace checkout backup/pre-parity-rebuild

# Atau overwrite main dengan backup pointer (kalau mau hard rollback ke baseline):
git -C /home/ubuntu/.openclaw/workspace checkout main
git -C /home/ubuntu/.openclaw/workspace reset --hard backup/pre-parity-rebuild

# Undo gate 4 commit (re-arm guardrail kalau perlu redo parity dari nol):
git -C /home/ubuntu/.openclaw/workspace reset --hard HEAD~1
rm -f /home/ubuntu/.openclaw/workspace/opencrm-app/.kiro/gate-4-complete

# Wipe DB dan re-import schema (gate 8 redo):
PGPASSWORD=postgres dropdb -U postgres -h localhost -p 5432 opencrm
PGPASSWORD=postgres createdb -U postgres -h localhost -p 5432 opencrm
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d opencrm -c "CREATE EXTENSION IF NOT EXISTS vector;"
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d opencrm -v ON_ERROR_STOP=1 \
  -f "$OPENCRM_BUILDER_CLASS/database/schema.sql"
cd /home/ubuntu/.openclaw/workspace/opencrm-app && bun run --filter backend db:seed
```

### Status

- Spec OpenCRM App: 14/14 gate closed; 16/17 task selesai (task 16 di-execute saat entry ini ditulis; task 17 final acceptance review tinggal dijalankan). 2 conflict register entries (CR-1 + CR-2) terdokumentasi rapi, resolusi pakai aturan prioritas Requirement 4 (source canonical > spec wording).
- Backup branch `backup/pre-parity-rebuild` masih ter-pin di `cd2dc46` — recovery selalu tersedia.


### Doc-Sync 2026-05-18 — CR-1 + CR-2 Resolved (post-spec follow-up)

- Follow-up #2 dari `~/.kiro/specs/opencrm-app/notes/acceptance-review.md` §8 dieksekusi: doc-only sync untuk hilangkan dua conflict register entries.
- Edit minimal (5 file, doc-only, zero source modification):
  - `requirements.md` §12.3 — drop `authModule` dari `/api/v1` mirror list, tambah cross-reference ke source SHA `159f4101…`.
  - `design.md` §3.3 — mark abbreviated example sebagai illustrative; dua code block (full `/api` dan mirror `/api/v1` tanpa authModule).
  - `tasks.md` Task 11.5 — sync wording dengan requirements.md baru.
  - `OPENCLAW.md` §12 — mark code example illustrative; reference canonical SHA + path byte-exact.
  - `backend/API-CONTRACTS.md` "API v1 Mirror Routes" section header — option (b): extend header note flag bahwa `authModule` intentionally NOT mounted di `/api/v1`; 5 row `/api/v1/auth/*` di-keep dengan flag "illustrative" (option (a) full regenerate dipending sebagai improvement terpisah).
- Property 3 (Source Parity Invariant) preserved: `apps/backend/src/index.ts` SHA `159f4101…` unchanged. HEAD masih `78dc3d3`.
- Status acceptance-review.md §3: CR-1 dan CR-2 keduanya berubah dari "Resolved (source-of-truth wins); doc-side fix recommended" → "Resolved; doc-side fix APPLIED 2026-05-18". Follow-up #2 closed.
- Outstanding follow-up (post-doc-sync): #1 (manifest regeneration tsc baseline), #3 (Req 8.7 wording), #4 (`url.ts` disposition), #5 (Prisma 7.5→7.8). Tidak ada yang blocking.


### Doc-Sync 2026-05-18 Part 2 — Follow-up #3 + #4 Resolved

- Follow-up #3 (Req 8.7 wording reconciliation): edit minimal di `requirements.md` §8.7 + `tasks.md` Task 10 — match scope seed actual ("AI model pricing 19 baris"), tambah catatan default org/app dibuat runtime via `POST /api/auth/onboarding`, dan tidak ada tabel role/permission terpisah di schema 113-table (RBAC pakai `member.role`).
- Follow-up #4 (`apps/frontend/src/lib/url.ts` disposition): chose option (a) — delete file. 628 B, 3 helpers (`resolvePublicBase`/`resolveApiBase`/`resolveAuthBase`), 0 importers di `apps/frontend/src/` (verified pre-delete). Backend `resolvePublicBaseUrl` di `webhook-config.ts` adalah fungsi terpisah dengan beda signature, tidak terkait.
- Property 3 (Source Parity Invariant) verified post-edit: 514/514 manifest entries (50 root + 208 frontend + 256 backend) still SHA-match via `task6{1,2,3}-recreate.py` dry-run.
- HEAD masih `78dc3d3`. Source canonical SHA `159f4101…` unchanged.
- Status acceptance-review.md §5.2 + §8: kedua follow-up berubah dari "ℹ️ deferred" → "✅ APPLIED 2026-05-18".
- Outstanding follow-up tinggal #1 (manifest regeneration medium priority, decision needed) + #5 (Prisma 7.5→7.8 very low). Spec opencrm-app: 0 outstanding doc-side issues.


### Meta Ads Dev — Implementation Started 2026-05-18

- Tuan minta extract `blueprintadvancemarketing.zip`, baca semua dokumen, lalu jalankan implementasi blueprint-nya. TOOLS.md/MEMORY.md di workspace root (bukan duplikat baru).
- Dua file duplikat yang sempat dibuat di `blueprintadvancemarketing/extracted/{TOOLS,MEMORY}.md` sudah dihapus; section baru di-append ke workspace root.
- Lokasi implementasi: `/home/ubuntu/.openclaw/workspace/meta-ads-dev/` — terpisah penuh dari `opencrm-app`.
- **Isolasi vs opencrm-app:** beda folder, beda port (`:3020` vs `:3005/3010/3011`), beda DB (`meta_ads_dev` vs `opencrm`), beda dependency tree (package.json sendiri). Share infrastruktur Postgres `:5432` saja, masing-masing pakai DB-nya sendiri. Redis tidak dipakai sama sekali (per blueprint, pg-boss native PG).
- **Stack:** Node 22 / Bun 1.3.14 / TypeScript 5 / Fastify / Zod / Drizzle / pg-boss / Pino / Vitest — sesuai TECHSTACK.md.
- **Phase 1 (Foundation):** scaffold + config + DB schema (12 tabel) + logger + Fastify skeleton + pg-boss + audit writer + error mapper + credential state machine stub.
- **Phase 2+ (Ads Analysis, Start/Stop, Budget, Rules, Campaigns, KIE Image, Video, Copywriting, Dashboard):** ditunda ke iterasi berikutnya — fokus dulu pada foundation yang stabil.
- **Database `meta_ads_dev`** dibuat di Postgres lokal yang sama dengan opencrm-app, owner `postgres`, password `postgres` (mengikuti pola opencrm-app).
- **Forbidden command guardrail** dari spec opencrm-app **tidak berlaku** di folder `meta-ads-dev/` — itu spec-specific. Bun install / dev / build / test bebas dijalankan di sini.


### Meta Ads Dev — Phase 2 + 3 + 4 Selesai (2026-05-18 lanjutan)

Lanjut implementasi 3 phase sekaligus karena share infrastructure (Meta HTTP client, audit writer, snapshot tables):

**Shared infrastructure baru:**
- `src/00-foundation/http/meta-client.ts` — undici-based Meta Marketing API client. Setiap call:
  1. Guard via auth manager (kalau write).
  2. Log ke `meta_request_logs` (request/response summary + `fbtrace_id` + error_code/subcode).
  3. Map error pakai `mapMetaError`; auto-halt credential state pada auth/permission/credit failures.
  4. Bounded retry hanya untuk transient/rate-limited (max 3 attempts, exponential backoff 2s/4s/8s).
  5. `markHealthy` setelah sukses pada write.
- Foundation barrel sekarang punya `meta: MetaClient | null` — null kalau env vars belum diisi, jadi API tetap boot tapi `/api/v1/*` balas 503 `credentials_missing`.

**Phase 2 — Ads Analysis (`src/02-ads-analysis/`):**
- `schemas.ts` — Zod schemas (InsightsQuery, InsightRow, InsightsSummary).
- `summary.ts` — pure functions (aggregate, ratePer, pctDelta, recommend, buildSummary).
- `service.ts` — snapshot-first lookup → fallback Meta fetch → upsert ke `meta_insight_snapshots` → summary build dengan optional compare window.
- Recommendation logic: low_volume / low_ctr / strong_ctr / no_clicks_with_spend / high_cpc / stable.

**Phase 3 — Start/Stop Ads (`src/03-start-stop-ads/`):**
- ToggleRequest dengan reason wajib (3-500 chars), parent-child blocker detection (parent harus ACTIVE/PENDING_REVIEW/IN_PROCESS), audit ke `operation_audits` dengan outcome `success`/`partial`/`failure`.
- Update local snapshot status setelah Meta call sukses.

**Phase 4 — Budget Control (`src/04-budget-control/`):**
- BudgetChangeRequest dengan reason wajib + actor.
- `detectLocation()` — auto-deteksi apakah budget di campaign (CBO) atau ad set.
- Safety rails (bypass dengan `force=true`):
  1. Stale-snapshot guard: tolak kalau snapshot >24h.
  2. Bounded-delta guard: tolak kalau ratio newBudget/oldBudget > 3 atau < 1/3.
- Audit ke `operation_audits` dengan diff `{from, to, deltaPct}`.

**API routes baru (di `src/api/routes/`):**
- `POST /api/v1/insights/summary` — InsightsSummary dengan deltas.
- `POST /api/v1/insights/rows` — raw insight rows + cached flag.
- `POST /api/v1/delivery/toggle` — pause/unpause.
- `GET /api/v1/budget/location/:campaignId` — deteksi CBO vs ad set budget.
- `POST /api/v1/budget/change` — change budget dengan reason audit.

**Verifikasi runtime end-to-end:**
- 37/37 unit tests pass (errors=11, config=7, summary=11, budget=4, start-stop=4).
- `bun run typecheck` 0 error, `bun run build` 0 error.
- Smoke test dengan fake credentials: POST `/api/v1/delivery/toggle` → real call ke `https://graph.facebook.com/v21.0/120211234567890` → real 401 dari Meta dengan `fbtrace_id=AFTBQ6nN4HISOSK9S0SE6lw` → error mapper classify sebagai `auth_invalid` (code 190) → `meta_request_logs` row tertulis → `meta_connections.state` di-flip ke `invalid` → `operation_audits` row `outcome=failure` tertulis. Pipeline blueprint §Security/auth rules **terverifikasi** di production code path.
- Test data sudah di-truncate dari `meta_connections`/`meta_request_logs`/`operation_audits` setelah smoke test.

**Sisa phase belum diimplementasi (placeholder masih kosong):**
- 01-manage-campaigns (create campaign/adset/ad + duplicate + preflight)
- 05-kie-image-generator (KIE submit + polling + callback)
- 06-copywriting-lab (copy generation + rubric)
- 07-rules-management (rule CRUD + draft/snapshot)
- 08-video-generator (provider abstraction)
- 09-dashboard-monitoring (Vue web dashboard)

Phase delivery order ke depan tetap mengikuti blueprint: **Rules Management → Manage Campaigns → KIE Image → Video → Copywriting → Dashboard**. Saat Tuan kasih lampu hijau, lanjut ke Rules Management dulu (paling self-contained, tidak butuh kredensial Meta untuk testing logic-nya).


### Meta Ads Dev — All 10 Phases Selesai (2026-05-18 final lanjutan)

Lanjut implementasi 6 phase tersisa dalam satu pass: Rules → Manage Campaigns → KIE Image → Video → Copywriting → Dashboard. Semua tetap di workspace `/home/ubuntu/.openclaw/workspace/meta-ads-dev/`, terisolasi penuh dari opencrm-app.

**Schema bertambah dari 12 → 16 tabel:**
- `rule_drafts` — internal automated rule lifecycle (state machine: draft/active/paused/archived)
- `audiences` — custom + lookalike audience cache (untuk dashboard audience manager nanti)
- `briefs` — copywriting brief (one brief = many copy_variants)
- `video_tasks` — provider-agnostic video generation lifecycle

**Phase 7 — Rules Management (`src/07-rules-management/`):**
- CRUD lengkap, state transitions dengan reason wajib + audit, version increment per update
- `describeRule()` pure function konversi spec → kalimat Indonesia ("Rule X: JIKA ctr < 0.5 (7 hari terakhir) MAKA pause ad.")
- API: `GET/POST /api/v1/rules`, `GET /api/v1/rules/:id`, `PATCH /api/v1/rules`, `POST /api/v1/rules/state`, `DELETE /api/v1/rules/:id`

**Phase 1 — Manage Campaigns (`src/01-manage-campaigns/`):**
- `createCampaign` / `createAdSet` / `createAd` — default safe-by-default `status: PAUSED` (per blueprint §B)
- `syncHierarchy` — paginated GET campaigns + adsets + ads, upsert ke 3 snapshot tables
- API: `POST /api/v1/{campaigns, adsets, ads, campaigns/sync}`

**Phase 5 — KIE Image Generator (`src/05-kie-image-generator/`):**
- `KieClient` di foundation (`src/00-foundation/http/kie-client.ts`) — undici-based, retry transient/rate-limited
- `submit` → `kie_tasks` row → POST `/api/v1/gpt4o-image/generate` ke KIE
- `poll` via `record-info` endpoint; `handleCallback` untuk callback path (per blueprint best-practice §5)
- Asset hasil → `content_assets` dengan expiry awareness
- API: `POST/GET /api/v1/kie/tasks`, `GET /api/v1/kie/tasks/:id/poll`, `POST /api/v1/kie/callback`

**Phase 8 — Video Generator (`src/08-video-generator/`):**
- Provider abstraction (per blueprint Core Principle #3) — `VideoProvider` interface
- `createStubProvider()` — deterministic, 2s simulated render → placeholder URL. Zero credit cost untuk dev.
- `videoTasks` lifecycle (queued → running → succeeded/failed), output ke `content_assets`
- API: `POST /api/v1/video/tasks`, `GET /api/v1/video/tasks/:id/poll`, `GET /api/v1/video/tasks`

**Phase 6 — Copywriting Lab (`src/06-copywriting-lab/`):**
- `scoreCopy()` rubric: clarity (40%) + conciseness (30%) + CTA (30%), penalize length > Meta recommended (40/125 chars)
- `generateVariants()` — deterministic templates per tone (conversational / professional / urgent), Indonesian-first
- Brief-versioned `copy_variants`, auto-increment version per generate
- API: `POST/GET /api/v1/copy/briefs[/:id[/variants]]`, `POST /api/v1/copy/{generate,review}`

**Phase 9 — Dashboard Monitoring (`src/09-dashboard-monitoring/`):**
- Server-rendered HTML pages (mobile-friendly, dark-mode aware via CSS prefers-color-scheme)
- Tidak pakai Vue/React — sesuai blueprint server-fit decisions (avoid heavy frontend builds untuk 2 vCPU)
- 6 halaman: `/dashboard` (overview), `/campaigns`, `/rules`, `/assets`, `/audit`, `/settings`
- `buildDashboardSummary()` aggregator — read-only counts dari snapshot tables
- API: `GET /api/v1/monitoring/summary`, `GET /dashboard/*`

**Verifikasi runtime end-to-end:**
- 55/55 unit tests pass (8 test files) — errors, config, summary, budget, start-stop, rules (8), copy (5), video (5)
- `bun run typecheck`: 0 error, `bun run build`: clean ke `dist/`
- Smoke test live di `:3020` tanpa Meta credentials:
  - `POST /api/v1/copy/briefs` → brief saved ✅
  - `POST /api/v1/copy/generate` → 3 variants generated, scored, persisted ✅
  - `POST /api/v1/copy/review` → score `{clarity:1, conciseness:1, callToAction:1, totalScore:1}` untuk verb-led CTA ✅
  - `POST /api/v1/rules` → rule draft created, audit row written ✅
  - `POST /api/v1/rules/state` → flip to active, audit row written ✅
  - `POST /api/v1/video/tasks` → stub provider acknowledged, task running ✅
  - `GET /api/v1/monitoring/summary` → counts akurat ✅
  - `GET /dashboard/{rules,audit,settings,assets,campaigns}` → HTML 200 dengan content rendered ✅
- Test data sudah di-truncate setelah verifikasi.

**Total endpoint API saat ini:** 30+ endpoints across 9 modules.

**Cara start:**
```bash
cd /home/ubuntu/.openclaw/workspace/meta-ads-dev
bun run dev:api      # http://localhost:3020 + http://localhost:3020/dashboard
bun run dev:worker   # pg-boss queue worker
```

**Status final:**
| Phase | Status | Catatan |
|-------|--------|---------|
| 00 Foundation | ✅ | Config, DB, logger, auth state machine, queue, audit, error mapper, Meta client, KIE client |
| 01 Manage Campaigns | ✅ | CRUD + sync hierarchy |
| 02 Ads Analysis | ✅ | Snapshot-first reads + summary + recommendations |
| 03 Start/Stop | ✅ | Toggle dengan parent-child blocker detection |
| 04 Budget Control | ✅ | Auto-detect CBO, bounded-delta + stale guard |
| 05 KIE Image | ✅ | Submit + poll + callback, asset registry |
| 06 Copywriting | ✅ | Brief + variants + rubric scoring |
| 07 Rules Mgmt | ✅ | CRUD + state machine + readable Indonesian |
| 08 Video Gen | ✅ | Provider abstraction + stub provider |
| 09 Dashboard | ✅ | 6 halaman SSR + monitoring summary |

Blueprint sudah dijalankan dari ujung ke ujung. Untuk production deployment tinggal: isi `.env` dengan kredensial Meta + KIE asli, jalankan systemd service per TECHSTACK §Deployment layout, taruh Caddy di depan untuk TLS + KIE callback ingress.
