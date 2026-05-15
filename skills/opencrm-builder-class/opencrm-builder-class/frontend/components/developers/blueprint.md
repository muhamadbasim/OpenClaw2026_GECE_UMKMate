# Blueprint — Developer Components

## Objective
Hidden compatibility developer tools components: API docs viewer, API tool builder, webhook management UI. Do not expose Developers through Sidebar or BottomNav in this class scope.

## Source path
`apps/frontend/src/components/developers/`

## File structure
```
components/developers/
  webhooks-expandable-panel.tsx (477 lines)
  submenu-row.tsx (153 lines)
  subsection-tabs.tsx (90 lines)
```

### File descriptions
- **`webhooks-expandable-panel.tsx`** — 477 lines
- **`submenu-row.tsx`** — 153 lines
- **`subsection-tabs.tsx`** — 90 lines

## Implementation status
### Selesai
- [x] Directory structure — 3 files, 720 total lines
- [x] `webhooks-expandable-panel.tsx` — 477 lines
- [x] `submenu-row.tsx` — 153 lines
- [x] `subsection-tabs.tsx` — 90 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
