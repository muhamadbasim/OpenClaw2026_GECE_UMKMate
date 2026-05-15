# Blueprint — Custom Hooks

## Objective
Reusable React hooks: mobile detection (use-mobile.ts) dan timezone management (useTimezone.ts).

## Source path
`apps/frontend/src/hooks/`

## File structure
```
hooks/
  useTimezone.ts (151 lines)
  use-mobile.ts (20 lines)
```

### File descriptions
- **`useTimezone.ts`** — 151 lines
- **`use-mobile.ts`** — 20 lines

## Implementation status
### Selesai
- [x] Directory structure — 2 files, 171 total lines
- [x] `useTimezone.ts` — 151 lines
- [x] `use-mobile.ts` — 20 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
