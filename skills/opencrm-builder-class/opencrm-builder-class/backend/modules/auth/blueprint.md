# Blueprint — Auth Module

## Objective
Authentication, registration, session management, organization creation, onboarding, and API key auth resolution.

## Responsibilities
- Email/password login via Better Auth
- Session management (7-day expiry, daily renewal)
- Organization creation + onboarding flow
- User profile update (name, timezone)
- Auth context resolution for API calls
- Organization member management
- Token refresh flow

## Better Auth Parity Contract
Follow `OPENCLAW.md section 9`.

- Frontend login/register must use root Better Auth `/auth/sign-in/email` and `/auth/sign-up/email`.
- This module must keep `/api/auth/context`, `/api/auth/onboarding`, `/api/auth/me`, and `/api/auth/logout`.
- `getAuthenticatedSessionUser()` must try `auth.api.getSession({ headers: request.headers })` first, then fallback to Bearer token lookup in `session.token`.
- `/api/auth/context` returns `401 { success: false, error: 'Unauthorized' }` if no session.
- `/api/auth/context` returns `{ success: true, onboardingRequired: !organization, organization }`.
- `/api/auth/onboarding` creates/links organization + internal app, updates `users.app_id`, stores active organization on session, creates owner member, and seeds default team/division.
- `/api/auth/logout` must call Better Auth `signOut`.

## File structure
```
modules/auth/
  index.ts (619 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/auth`. 619 lines.

## Route prefix
`/auth`

## Key tables
- `session`
- `account`
- `verification`
- `organization`
- `member`
- `invitation`
- `users`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 619 lines
- [x] Route registration under `/auth`
- [x] Multi-tenant isolation via `app_id` context


### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
