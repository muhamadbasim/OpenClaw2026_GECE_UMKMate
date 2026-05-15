# Blueprint — User Module

## Objective
User profile management with timezone, preferences, and password updates.

## Responsibilities
- User profile retrieval
- Profile update (name, timezone)
- Password change
- User listing per app

## File structure
```
modules/user/
  index.ts (131 lines)
  model.ts (51 lines)
  service.ts (82 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/user`. 131 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 51 lines.
- **`service.ts`** — Core business logic. 82 lines.

## Route prefix
`/api/user`

## Key tables
- `users`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 264 lines
- [x] Route registration under `/api/user`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 51 lines
- [x] Service — 82 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
