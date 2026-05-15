# Blueprint — Label Module

## Objective
Label management and conversation-label association for conversation categorization.

## Responsibilities
- Label CRUD per app (with color)
- Conversation-label association (M2M)
- Bulk label management

## File structure
```
modules/label/
  index.ts (132 lines)
  model.ts (38 lines)
  service.ts (152 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/labels`. 132 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 38 lines.
- **`service.ts`** — Core business logic. 152 lines.

## Route prefix
`/api/labels`

## Key tables
- `labels`
- `conversation_labels`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 322 lines
- [x] Route registration under `/api/labels`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 38 lines
- [x] Service — 152 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
