# Blueprint — Orders Module

## Objective
Order management with full lifecycle tracking, invoice generation, and payment integration.

## Responsibilities
- Order CRUD with full lifecycle
- Order item management
- Invoice generation
- Payment status tracking
- Order search + filtering

## File structure
```
modules/orders/
  index.ts (867 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/orders`. 867 lines.

## Route prefix
`/api/orders`

## Key tables
- `orders`
- `order_items`
- `order_invoices`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 867 lines
- [x] Route registration under `/api/orders`
- [x] Multi-tenant isolation via `app_id` context


### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
