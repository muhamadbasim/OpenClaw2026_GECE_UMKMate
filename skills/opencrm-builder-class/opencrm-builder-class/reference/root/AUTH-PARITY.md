# Auth Parity — Better Auth Login/Register Contract

Tujuan file ini: login dan register wajib berhasil, wajib lewat Better Auth, dan cara baca user/session/org wajib sama dengan OpenCRM app.

## Mandatory Rule
Jangan membuat auth custom sendiri untuk login/register. Frontend auth pages wajib memanggil Better Auth root surface:

```text
POST /auth/sign-in/email
POST /auth/sign-up/email
```

Jangan ganti menjadi `/api/auth/login` untuk halaman login/register. `/api/auth/*` hanya untuk context/onboarding/me/logout compatibility.

## Backend Better Auth Surface
`apps/backend/src/auth.ts` wajib:

- import `betterAuth` dari `better-auth`
- import `prismaAdapter` dari `better-auth/adapters/prisma`
- set `baseURL` dari `BETTER_AUTH_URL || 'http://localhost:3010'`
- set `basePath: '/auth'`
- pakai Prisma adapter provider `postgresql`
- map user model ke `users`
- map field user:
  - `image -> avatar_url`
  - `createdAt -> created_at`
  - `updatedAt -> updated_at`
- session model: `session`
- account model: `account`
- verification model: `verification`
- `emailAndPassword.enabled = true`
- `emailAndPassword.autoSignInAfterRegistration = true`
- `trustedOrigins` wajib include frontend local `http://localhost:3005`
- mount `auth.handler(request)` untuk `GET` dan `POST`

Canonical shape:

```ts
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3010',
  basePath: '/auth',
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  user: {
    modelName: 'users',
    fields: { image: 'avatar_url', createdAt: 'created_at', updatedAt: 'updated_at' },
  },
  session: { modelName: 'session', expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  account: { modelName: 'account' },
  verification: { modelName: 'verification' },
  emailAndPassword: { enabled: true, autoSignInAfterRegistration: true },
})
```

`apps/backend/src/index.ts` wajib `.use(betterAuthPlugin)` sebelum `.use(appContext)` dan sebelum `/api` modules.

## Frontend Auth Base
Login/register wajib memakai:

```ts
const AUTH_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/auth`
  : 'http://localhost:3010/auth'
```

Semua request auth wajib `credentials: 'include'` agar Better Auth session cookie tersimpan.

## Login Flow
`apps/frontend/src/routes/login.tsx` wajib:

1. `fetch(`${AUTH_BASE}/sign-in/email`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })`
2. Jika response tidak OK, tampilkan error dari `errorData.error || 'Login failed'`.
3. Jika sukses dan ada `data.token`, simpan `localStorage.setItem('scalechat_token', data.token)`.
4. Simpan user: `localStorage.setItem('scalechat_user', JSON.stringify(data.user))`.
5. Panggil `syncOrganizationContextFromSession()`.
6. Redirect:
   - `/onboarding` jika `context.onboardingRequired || !context.organization`
   - `/dashboard` jika organization sudah ada
7. Jika context sync gagal, fallback redirect `/dashboard`.

## Register Flow
`apps/frontend/src/routes/register.tsx` wajib:

1. Validasi password dan confirm password sama.
2. Validasi password minimal 8 karakter.
3. `fetch(`${AUTH_BASE}/sign-up/email`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, name }) })`
4. Jika response tidak OK, tampilkan error dari `errorData.error || 'Registration failed'`.
5. Jika sukses dan ada `signupData.token`, simpan `localStorage.setItem('scalechat_token', signupData.token)`.
6. Simpan user minimal:

```ts
localStorage.setItem(
  'scalechat_user',
  JSON.stringify({ id: signupData.user?.id, name, email }),
)
```

7. Panggil `syncOrganizationContextFromSession()`.
8. Redirect:
   - `/onboarding` jika `context.onboardingRequired || !context.organization`
   - `/dashboard` jika organization sudah ada
9. Jika context sync gagal, fallback redirect `/onboarding`.

## User And Org Context Storage
OpenCRM reads auth/user/org from both Better Auth cookies and localStorage.

### localStorage keys
```text
scalechat_token       Better Auth session token mirror for Authorization header
scalechat_user        JSON user object for Sidebar/TopBar/AppLayout
scalechat_org_id      active organization id
scalechat_org_slug    active organization slug
scalechat_org_name    active organization name
scalechat_app_slug    same as org slug
scalechat_app_id      internal app uuid, fallback to org slug if not resolved yet
scalechat_app_secret  optional legacy integration secret
auth_token            legacy helper token mirror only
```

### Cookie keys
```text
scalechat_org_id
scalechat_org_slug
scalechat_org_name
scalechat_app_id
```

Cookie options:

```text
Path=/
Max-Age=2592000
SameSite=Lax
```

## syncOrganizationContextFromSession
`apps/frontend/src/lib/organization.ts` wajib memanggil:

```text
GET /api/auth/context
credentials: include
```

Behavior:

- `401` -> `{ authenticated: false, onboardingRequired: false, organization: null }`
- `200` dengan organization -> persist org ke localStorage + cookies
- `200` tanpa organization -> `{ authenticated: true, onboardingRequired: Boolean(payload.onboardingRequired), organization: null }`

Organization payload minimal:

```ts
{
  id: string
  name: string
  slug: string
  appId?: string
}
```

## App Layout Session Read
`apps/frontend/src/routes/_app.tsx` wajib:

1. Baca `scalechat_user` dari localStorage.
2. Normalize user:
   - jika shape `{ user: {...} }`, pakai nested `user`
   - fallback `name = candidate.name || email prefix || 'User'`
   - role lewat `extractNormalizedRole(candidate)`
3. Baca `scalechat_token`.
4. Jika token ada, anggap authenticated dan lanjut render.
5. Jika token tidak ada, panggil `syncOrganizationContextFromSession()` untuk fallback Better Auth cookie session.
6. Jika tidak authenticated, redirect `/login`.
7. Jika onboardingRequired, redirect `/onboarding`.

## API Headers After Login
`apps/frontend/src/lib/api.ts` dan `src/lib/server.ts` wajib mengirim:

```text
Authorization: Bearer <scalechat_token>
X-Org-Slug / x-org-slug: cookie scalechat_org_slug, fallback localStorage scalechat_org_slug
X-App-Id / x-app-id: cookie scalechat_app_id, fallback localStorage scalechat_app_id
X-App-Secret / x-app-secret: optional localStorage scalechat_app_secret
```

Do not rely on only cookies for API module calls. Keep the bearer token mirror because backend `appContext` accepts both Bearer token and Better Auth cookie.

## Backend Auth Context
`apps/backend/src/modules/auth/index.ts` wajib:

- `GET /api/auth/context`
  - authenticate via `auth.api.getSession({ headers: request.headers })`
  - fallback Bearer token lookup in `session.token`
  - return `401 { success: false, error: 'Unauthorized' }` if no user
  - resolve workspace context for user
  - return `{ success: true, onboardingRequired: !organization, organization }`
- `POST /api/auth/onboarding`
  - require session/Bearer auth
  - create organization if missing
  - create/link internal `apps`
  - create owner `member`
  - update `users.app_id`, `users.organization_slug`, `users.organization_name`
  - update active organization in `session`
  - seed default team/division
  - return `{ success: true, onboardingRequired: false, organization }`
- `GET /api/auth/me`
  - use Better Auth session
- `POST /api/auth/logout`
  - call `auth.api.signOut({ headers: request.headers })`

## Backend appContext Resolution
`apps/backend/src/plugins/app-context.ts` wajib resolve tenant in this order:

1. Bearer token -> `session.token` -> `userId`
2. Better Auth cookie -> `auth.api.getSession()` -> `userId`
3. User `app_id` -> internal app uuid
4. User organization/member fallback -> ensure organization app link -> persist `users.app_id`
5. Explicit integration headers/query/body:
   - `x-app-id`
   - `x-app-secret`
   - `x-api-key`
6. Return context:

```ts
{
  orgId: null,
  orgSlug,
  appUuid,
  userId,
  resolvedAppId: appUuid,
  rawAppId: orgSlug,
  integrationAuthError,
}
```

## Acceptance Checklist
Auth is not complete until all pass:

- Register creates a Better Auth user and session cookie.
- Register stores `scalechat_token` if returned.
- Register stores `scalechat_user`.
- Register redirects to `/onboarding` when no organization exists.
- Onboarding creates organization, member, app link, default team/division, and persists org/app context.
- Login with same account succeeds through `/auth/sign-in/email`.
- Login stores `scalechat_token` and `scalechat_user`.
- Login redirects to `/dashboard` when organization exists.
- Refreshing `/dashboard` still works with localStorage token.
- Clearing localStorage but keeping Better Auth cookie still resolves session through `/api/auth/context`.
- API calls after login include Authorization, org slug, and app id headers.
- Logout calls `/api/auth/logout` and clears localStorage/cookies in frontend.

## Split-Code Strategy
Untuk akurasi 100%, jangan share satu source code besar. Lebih stabil untuk OpenClaw jika contoh kode dipecah menjadi kontrak kecil:

- `AUTH-PARITY.md` untuk auth/login/register/session.
- `frontend/NAVIGATION-SCOPE.md` untuk sidebar.
- `frontend/UI-REFERENCE.md` untuk HTML/class/token.
- `SOURCE-TREE-PARITY.md` untuk daftar file sebelum run.
- `backend/API-CONTRACTS.md` untuk endpoint.
- `backend/STATE-MACHINES.md` untuk behavior.

Jika butuh contoh kode, berikan canonical snippet per file/fungsi seperti di atas, bukan full repo dump. Ini membuat hasil lebih akurat tanpa membuat siswa bergantung pada copy-paste source mentah.
