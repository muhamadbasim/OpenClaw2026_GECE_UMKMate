# Blueprint — App Center Components

## Objective
Hidden compatibility app center components: app cards, install flows, dan app detail panels. Do not expose Apps through Sidebar or BottomNav in this class scope.

## Source path
`apps/frontend/src/components/apps/`

## File structure
- See subdirectories

### File descriptions
- (No direct files — see subdirectories)

## Implementation status
### Selesai
- [x] Directory structure — 0 files, 0 total lines


### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
