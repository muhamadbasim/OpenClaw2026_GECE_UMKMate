# Blueprint — Orchestration Module

## Objective
Workflow orchestration for cross-module coordination.

## Responsibilities
- Cross-module workflow coordination
- Event-driven orchestration

## File structure
```
modules/orchestration/
  index.ts (88 lines)
  model.ts (47 lines)
  service.ts (84 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/orchestration`. 88 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 47 lines.
- **`service.ts`** — Core business logic. 84 lines.

## Route prefix
`/api/orchestration`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 219 lines
- [x] Route registration under `/api/orchestration`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 47 lines
- [x] Service — 84 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
