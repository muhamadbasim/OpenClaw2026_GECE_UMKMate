# Blueprint — Login Page

## Objective
Email/password login page with Better Auth integration.

## Auth Contract
Follow `OPENCLAW.md section 9`.

- Call `POST ${AUTH_BASE}/sign-in/email`.
- `AUTH_BASE = VITE_API_URL ? VITE_API_URL + '/auth' : 'http://localhost:3010/auth'`.
- Request must use `credentials: 'include'`.
- Body: `{ email, password }`.
- On success, persist `scalechat_token` when returned.
- Always persist `scalechat_user` from `data.user`.
- Call `syncOrganizationContextFromSession()`.
- Redirect `/onboarding` if onboarding is required or no organization exists; otherwise `/dashboard`.
- Do not replace this with `/api/auth/login`.

## Source path
`apps/frontend/src/routes/`

## File structure
```
routes/
  login.tsx (200 lines)
```

### File descriptions
- **`login.tsx`** — 200 lines

## Implementation status
### Selesai
- [x] Directory structure — 1 files, 200 total lines
- [x] `login.tsx` — 200 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
