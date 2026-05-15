# Blueprint — Webhooks Module (External)

## Objective
External webhook receivers for payment providers (Pakasir, Xendit).

## Responsibilities
- Pakasir payment webhook
- Payment status update processing

## File structure
```
modules/webhooks/
  index.ts (7 lines)
  pakasir.ts (43 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/webhooks`. 7 lines.
- **`pakasir.ts`** — pakasir. 43 lines.

## Route prefix
`/api/webhooks`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 50 lines
- [x] Route registration under `/api/webhooks`
- [x] Multi-tenant isolation via `app_id` context
- [x] Pakasir — 43 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
