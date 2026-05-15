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
