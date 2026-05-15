# Blueprint Advance Marketing

Folder ini berisi dua proyek blueprint yang saling terkait:

## 1. Meta Ads Dev — Internal Ads Operations System

Sistem internal modular monolith untuk operasi Meta Ads dari satu workspace terstruktur.

| Dokumen | Isi |
|---------|-----|
| `blueprint.md` | Arsitektur, prinsip, folder map, delivery phases, security rules |
| `PRD.md` | Product Requirements — goals, functional/non-functional requirements, milestones |
| `TECHSTACK.md` | Stack decisions — Fastify, Drizzle, pg-boss, Pino, Vitest, systemd, Caddy |

**Ringkasan arsitektur:**
- Modular monolith TypeScript + Fastify + PostgreSQL
- 2 proses: API service + Worker service
- 10 modul: foundation, manage-campaigns, ads-analysis, start-stop-ads, budget-control, kie-image-generator, copywriting-lab, rules-management, video-generator, dashboard-monitoring
- Target server: 2 vCPU / 7.5 GB RAM / Node.js 22
- External deps: Meta Marketing API, KIE.ai API, Caddy

## 2. UMKMate — AI Agent Teman Bisnis UMKM Indonesia (Hackathon)

Multi-agent OpenClaw untuk membangun infrastruktur digital UMKM dalam 47 detik.

| Dokumen | Isi |
|---------|-----|
| `UMKMate_Final_Plan.md` | Full hackathon plan — arsitektur, decision logic, demo script, pitch deck |

**Ringkasan arsitektur:**
- Orchestrator: OpenClaw AI Agent
- Tool 1: Biver.id API (landing page + Doku payment)
- Tool 2: Meta Ads MCP (paid traffic, fallback ke organic)
- Tool 3: Repliz API (organic social + auto-post + auto-reply DM)
- Tool 4: Doku MCP (Special Track — monitoring transaksi real-time)
- Tool 5: OpenClaw CRM (opsional — WhatsApp AI flow)

---

## Hubungan Kedua Proyek

- **Meta Ads Dev** = backend system yang mengelola operasi Meta Ads secara teknis (campaign CRUD, insights, rules, budget, creative generation)
- **UMKMate** = agent layer di atas yang mengorkestrasikan Meta Ads Dev + tools lain (Biver, Repliz, Doku) untuk end-user UMKM

Meta Ads Dev bisa menjadi engine di balik "Tool 2: Meta Ads" di UMKMate.

---

*Source ZIP: `blueprintadvancemarketing.zip` (17.8 KB, 3 files)*
