# Blueprint — Developer Keys Module

## Objective
API key management for external integrations with key generation, validation, and business ID resolution.

## Responsibilities
- API key generation + CRUD
- Key validation + business ID resolution
- API key-based auth for external clients

## File structure
```
modules/developer-keys/
  index.ts (141 lines)
  service.ts (677 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/developer-keys`. 141 lines.
- **`service.ts`** — Core business logic. 677 lines.

## Route prefix
`/api/developer-keys`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 818 lines
- [x] Route registration under `/api/developer-keys`
- [x] Multi-tenant isolation via `app_id` context
- [x] Service — 677 lines

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
