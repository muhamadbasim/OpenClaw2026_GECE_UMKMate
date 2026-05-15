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
