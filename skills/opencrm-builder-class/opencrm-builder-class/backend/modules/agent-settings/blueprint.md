# Blueprint — Agent Settings Module

## Objective
App-level agent configuration and per-user overrides for permissions and behavior.

## Responsibilities
- Get/update app-wide agent settings
- Per-user setting overrides
- Permission flags: takeover, broadcast, quick replies, etc.
- Default ticket board configuration

## File structure
```
modules/agent-settings/
  index.ts (43 lines)
  model.ts (42 lines)
  service.ts (217 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/agent-settings`. 43 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 42 lines.
- **`service.ts`** — Core business logic. 217 lines.

## Route prefix
`/api/agent-settings`

## Key tables
- `agent_settings`
- `agent_settings_overrides`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 302 lines
- [x] Route registration under `/api/agent-settings`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 42 lines
- [x] Service — 217 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
