# Blueprint — Canned Response Module

## Objective
Quick reply template management with shortcodes for agent efficiency.

## Responsibilities
- CRUD quick reply templates
- Shortcode-based lookup
- Per-app scoping

## File structure
```
modules/canned-response/
  index.ts (49 lines)
  model.ts (19 lines)
  service.ts (26 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/canned-responses`. 49 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 19 lines.
- **`service.ts`** — Core business logic. 26 lines.

## Route prefix
`/api/canned-responses`

## Key tables
- `canned_responses`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 94 lines
- [x] Route registration under `/api/canned-responses`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 19 lines
- [x] Service — 26 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
