# Blueprint — Payment Pages

## Objective
Payment confirmation: /payment/success.

## Source path
`apps/frontend/src/routes/`

## File structure
```
routes/
  payment/success.tsx (463 lines)
```

### File descriptions
- **`payment/success.tsx`** — 463 lines

## Implementation status
### Selesai
- [x] Directory structure — 1 files, 463 total lines
- [x] `payment/success.tsx` — 463 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
