# Blueprint — Register Page

## Objective
Registration page with Better Auth email/password.

## Auth Contract
Follow `OPENCLAW.md section 9`.

- Validate password confirmation before request.
- Require password length >= 8.
- Call `POST ${AUTH_BASE}/sign-up/email`.
- `AUTH_BASE = VITE_API_URL ? VITE_API_URL + '/auth' : 'http://localhost:3010/auth'`.
- Request must use `credentials: 'include'`.
- Body: `{ email, password, name }`.
- On success, persist `scalechat_token` when returned.
- Persist `scalechat_user` as `{ id: signupData.user?.id, name, email }`.
- Call `syncOrganizationContextFromSession()`.
- Redirect `/onboarding` if onboarding is required or no organization exists; otherwise `/dashboard`.
- Do not implement custom registration outside Better Auth.

## Source path
`apps/frontend/src/routes/`

## File structure
```
routes/
  register.tsx (180 lines)
```

### File descriptions
- **`register.tsx`** — 180 lines

## Implementation status
### Selesai
- [x] Directory structure — 1 files, 180 total lines
- [x] `register.tsx` — 180 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
