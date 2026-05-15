# Blueprint — Flow Builder Components

## Objective
Custom node type definitions, rendering, dan configuration forms untuk React Flow visual workflow builder.

## Source path
`apps/frontend/src/components/flows/`

## File structure
```
components/flows/
  AIConfigForm.tsx (746 lines)
  AINodes.tsx (471 lines)
  AINodeTypes.tsx (330 lines)
```

### File descriptions
- **`AIConfigForm.tsx`** — 746 lines
- **`AINodes.tsx`** — 471 lines
- **`AINodeTypes.tsx`** — 330 lines

## Implementation status
### Selesai
- [x] Directory structure — 3 files, 1547 total lines
- [x] `AIConfigForm.tsx` — 746 lines
- [x] `AINodes.tsx` — 471 lines
- [x] `AINodeTypes.tsx` — 330 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
