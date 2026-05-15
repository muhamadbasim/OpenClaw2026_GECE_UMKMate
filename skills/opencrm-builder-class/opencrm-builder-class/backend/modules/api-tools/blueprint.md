# Blueprint — API Tools Module

## Objective
External API tool definitions that can be invoked by AI agents during conversations.

## Responsibilities
- CRUD API tool definitions
- Tool schema validation
- Tool invocation by AI chatbot

## File structure
```
modules/api-tools/
  index.ts (304 lines)
  service.ts (329 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/api-tools`. 304 lines.
- **`service.ts`** — Core business logic. 329 lines.

## Route prefix
`/api/api-tools`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 633 lines
- [x] Route registration under `/api/api-tools`
- [x] Multi-tenant isolation via `app_id` context
- [x] Service — 329 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
