# Blueprint — Template Variables Module

## Objective
Dynamic variable definitions for WhatsApp message templates.

## Responsibilities
- Variable definition CRUD
- Variable type management
- Template parameter mapping

## File structure
```
modules/template-variables/
  index.ts (43 lines)
  model.ts (26 lines)
  service.ts (32 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/template-variables`. 43 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 26 lines.
- **`service.ts`** — Core business logic. 32 lines.

## Route prefix
`/api/template-variables`

## Key tables
- `template_variables`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 101 lines
- [x] Route registration under `/api/template-variables`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 26 lines
- [x] Service — 32 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
