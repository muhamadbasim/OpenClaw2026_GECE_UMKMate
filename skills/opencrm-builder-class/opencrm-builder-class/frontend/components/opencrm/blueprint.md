# Blueprint — OpenCRM Shared Components

## Objective
Shared components dan styles khusus OpenCRM branding: shared.tsx + opencrm.css.

## Source path
`apps/frontend/src/components/opencrm/`

## File structure
```
components/opencrm/
  opencrm.css (268 lines)
  shared.tsx (186 lines)
```

### File descriptions
- **`opencrm.css`** — 268 lines
- **`shared.tsx`** — 186 lines

## Implementation status
### Selesai
- [x] Directory structure — 2 files, 454 total lines
- [x] `opencrm.css` — 268 lines
- [x] `shared.tsx` — 186 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
