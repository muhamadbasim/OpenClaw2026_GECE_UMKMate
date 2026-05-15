# Blueprint — WABA Module

## Objective
WhatsApp Business Account (WABA) embedded signup flow and account management.

## Responsibilities
- WABA embedded signup
- Account listing
- Phone number registration

## File structure
```
modules/waba/
  index.ts (151 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/waba`. 151 lines.

## Route prefix
`/api/waba`

## Key tables
- `whatsapp_channels`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 151 lines
- [x] Route registration under `/api/waba`
- [x] Multi-tenant isolation via `app_id` context


### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
