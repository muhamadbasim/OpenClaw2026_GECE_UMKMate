# Blueprint — Handover Module

## Objective
Agent handover queue management for AI-to-human and agent-to-agent transfers with approval/rejection flow.

## Responsibilities
- Handover request creation (AI → human, agent → agent)
- Request approval/rejection flow
- Pending handover queue listing
- SLA due tracking
- AI intent + reason logging
- Auto-handover from workflow engine

## File structure
```
modules/handover/
  index.ts (268 lines)
  service.ts (1372 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/handover`. 268 lines.
- **`service.ts`** — Core business logic. 1372 lines.

## Route prefix
`/api/handover`

## Key tables
- `handover_requests`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 1640 lines
- [x] Route registration under `/api/handover`
- [x] Multi-tenant isolation via `app_id` context
- [x] Service — 1372 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
