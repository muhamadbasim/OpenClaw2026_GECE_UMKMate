# Blueprint — Type Definitions

## Objective
TypeScript type definitions: pg.d.ts untuk PostgreSQL compatibility types.

## Source path
`apps/frontend/src/types/`

## File structure
```
types/
  pg.d.ts (11 lines)
```

### File descriptions
- **`pg.d.ts`** — 11 lines

## Implementation status
### Selesai
- [x] Directory structure — 1 files, 11 total lines
- [x] `pg.d.ts` — 11 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
