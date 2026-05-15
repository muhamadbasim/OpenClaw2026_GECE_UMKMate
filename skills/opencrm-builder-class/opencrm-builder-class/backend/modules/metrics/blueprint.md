# Blueprint — Metrics Module

## Objective
Conversation and agent analytics with configurable time ranges and export capabilities.

## Responsibilities
- Conversation metrics (response time, resolution time, CSAT)
- Agent performance metrics
- Configurable time range analysis
- Dashboard KPI data aggregation

## File structure
```
modules/metrics/
  index.ts (76 lines)
  model.ts (26 lines)
  service.ts (1281 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/metrics`. 76 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 26 lines.
- **`service.ts`** — Core business logic. 1281 lines.

## Route prefix
`/api/metrics`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 1383 lines
- [x] Route registration under `/api/metrics`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 26 lines
- [x] Service — 1281 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
