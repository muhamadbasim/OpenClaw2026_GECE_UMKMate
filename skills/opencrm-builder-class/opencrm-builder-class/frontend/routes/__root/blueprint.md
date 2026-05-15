# Blueprint — Root Layout

## Objective
Root layout route: ThemeProvider, Sonner toaster, global meta tags.

## Source path
`apps/frontend/src/routes/`

## File structure
```
routes/
  __root.tsx (151 lines)
```

### File descriptions
- **`__root.tsx`** — 151 lines

## Implementation status
### Selesai
- [x] Directory structure — 1 files, 151 total lines
- [x] `__root.tsx` — 151 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
