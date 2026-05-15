# Blueprint — Routes (Pages)

## Objective
TanStack Router file-based routing. 40+ routes: root layout, auth pages (login, register, onboarding), protected pages (dashboard, chat, AI Agents, AI Playground, knowledge, flows, etc.), dan public pages (invoice, privacy, terms).

## Source path
`apps/frontend/src/routes/`

## File structure
```
routes/
  _app.tsx (292 lines)
  login.tsx (200 lines)
  register.tsx (180 lines)
  onboarding.tsx (170 lines)
  __root.tsx (151 lines)
  privacy.tsx (40 lines)
  terms.tsx (40 lines)
  index.tsx (15 lines)
```

### File descriptions
- **`_app.tsx`** — 292 lines
- **`login.tsx`** — 200 lines
- **`register.tsx`** — 180 lines
- **`onboarding.tsx`** — 170 lines; must follow `onboarding/blueprint.md` and `onboarding/SOURCE-REFERENCE.md`
- **`__root.tsx`** — 151 lines
- **`privacy.tsx`** — 40 lines
- **`terms.tsx`** — 40 lines
- **`index.tsx`** — 15 lines

## Implementation status
### Selesai
- [x] Directory structure — 8 files, 1088 total lines
- [x] `_app.tsx` — 292 lines
- [x] `login.tsx` — 200 lines
- [x] `register.tsx` — 180 lines
- [x] `onboarding.tsx` — 170 lines
- [x] `__root.tsx` — 151 lines
- [x] `privacy.tsx` — 40 lines
- [x] `terms.tsx` — 40 lines
- [x] `index.tsx` — 15 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
