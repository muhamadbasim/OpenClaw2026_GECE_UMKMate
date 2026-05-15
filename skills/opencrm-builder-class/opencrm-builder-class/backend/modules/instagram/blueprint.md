# Blueprint — Instagram Module

## Objective
Instagram DM channel integration with OAuth login, callback handling, and channel management.

## Responsibilities
- Instagram OAuth login flow
- OAuth callback handling
- Instagram channel CRUD
- Instagram page listing
- Channel disconnect

## File structure
```
modules/instagram/
  index.ts (249 lines)
  model.ts (22 lines)
  service.ts (319 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/instagram`. 249 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 22 lines.
- **`service.ts`** — Core business logic. 319 lines.

## Route prefix
`/api/instagram`

## Key tables
- `channel_accounts`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 590 lines
- [x] Route registration under `/api/instagram`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 22 lines
- [x] Service — 319 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
