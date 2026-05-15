# Blueprint — Authenticated Layout

## Objective
Authenticated layout wrapper: auth guard, organization context sync, role-based routing, Sidebar + TopBar + BottomNav.

## Screenshot Sidebar Contract
The authenticated shell must import and render `Sidebar`, `TopBar`, `BottomNav`, and `@/components/opencrm/opencrm.css`.

Sidebar and BottomNav must follow `frontend/NAVIGATION-SCOPE.md`. Hidden/takedown routes may exist, but they must not appear in navigation.

## Auth Session Contract
Follow `OPENCLAW.md section 9`.

- Parse `scalechat_user` from localStorage for `agent`.
- Read `scalechat_token` from localStorage.
- If token exists, continue render while app context resolves.
- If no token, call `syncOrganizationContextFromSession()` so Better Auth cookie sessions still work.
- Redirect unauthenticated users to `/login`.
- Redirect `onboardingRequired` users to `/onboarding`.
- App context initial `appId` should read `scalechat_app_id || scalechat_org_slug`.

## Source path
`apps/frontend/src/routes/`

## File structure
```
routes/
  _app.tsx (292 lines)
```

### File descriptions
- **`_app.tsx`** — 292 lines

## Implementation status
### Selesai
- [x] Directory structure — 1 files, 292 total lines
- [x] `_app.tsx` — 292 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
