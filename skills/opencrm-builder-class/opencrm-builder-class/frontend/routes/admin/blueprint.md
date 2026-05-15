# Blueprint — Admin Routes

## Objective
Admin-only pages for platform management.

## Source path
`apps/frontend/src/routes/_app/`

## File structure
```
routes/_app/
  team.tsx (2452 lines)
  chat.tsx (2088 lines)
  products.tsx (1950 lines)
  broadcast.tsx (1703 lines)
  ai.tsx (1345 lines)
  knowledge.tsx (1259 lines)
  settings.tsx (1194 lines)
  orders.tsx (902 lines)
  pipeline.tsx (683 lines)
  handover.tsx (610 lines)
  dashboard.tsx (592 lines)
  help.tsx (572 lines)
  analytics.tsx (514 lines)
  templates.tsx (418 lines)
  product-stock.tsx (370 lines)
  flows.tsx (299 lines)
  metrics.tsx (263 lines)
  integration.tsx (61 lines)
  outbound.tsx (10 lines)
```

### File descriptions
- **`team.tsx`** — 2452 lines
- **`chat.tsx`** — 2088 lines
- **`products.tsx`** — 1950 lines
- **`broadcast.tsx`** — 1703 lines
- **`ai.tsx`** — 1345 lines
- **`knowledge.tsx`** — 1259 lines
- **`settings.tsx`** — 1194 lines
- **`orders.tsx`** — 902 lines
- **`pipeline.tsx`** — 683 lines
- **`handover.tsx`** — 610 lines
- **`dashboard.tsx`** — 592 lines
- **`help.tsx`** — 572 lines
- **`analytics.tsx`** — 514 lines
- **`templates.tsx`** — 418 lines
- **`product-stock.tsx`** — 370 lines
- **`flows.tsx`** — 299 lines
- **`metrics.tsx`** — 263 lines
- **`integration.tsx`** — 61 lines
- **`outbound.tsx`** — 10 lines

## Implementation status
### Selesai
- [x] Directory structure — 19 files, 17285 total lines
- [x] `team.tsx` — 2452 lines
- [x] `chat.tsx` — 2088 lines
- [x] `products.tsx` — 1950 lines
- [x] `broadcast.tsx` — 1703 lines
- [x] `ai.tsx` — 1345 lines
- [x] `knowledge.tsx` — 1259 lines
- [x] `settings.tsx` — 1194 lines
- [x] `orders.tsx` — 902 lines
- [x] `pipeline.tsx` — 683 lines
- [x] `handover.tsx` — 610 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
