# Blueprint — WhatsApp Templates Module

## Objective
WhatsApp message template management via Meta Graph API.

## Responsibilities
- Template listing from Meta
- Template sync
- Template parameter management

## File structure
```
modules/whatsapp-templates/
  index.ts (204 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/whatsapp-templates`. 204 lines.

## Route prefix
`/api/whatsapp-templates`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 204 lines
- [x] Route registration under `/api/whatsapp-templates`
- [x] Multi-tenant isolation via `app_id` context


### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
