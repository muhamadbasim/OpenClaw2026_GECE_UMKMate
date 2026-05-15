# Blueprint - Onboarding Page

## Objective
Build the first-time workspace setup page at `/onboarding` so it matches the final OpenCRM app behavior and UI.

This page is public route shell, but it still requires an authenticated Better Auth session cookie. It never renders the app sidebar.

## Source Path
`apps/frontend/src/routes/onboarding.tsx`

## Canonical Reference
- UI/API source shape: `frontend/routes/onboarding/SOURCE-REFERENCE.md`
- Route/API map: `frontend/PAGE-API-MAP.md`
- Auth context helper: `frontend/lib/SOURCE-REFERENCE.md`
- Backend contract: `backend/API-CONTRACTS.md` rows `/api/auth/context` and `/api/auth/onboarding`

## Required UI
The page must use the same public auth-page visual language as login/register:

- Full viewport wrapper: `flex min-h-svh w-full items-center justify-center`
- Background: `bg-gradient-to-br from-primary/5 via-background to-primary/5`
- Inner width: `mx-auto w-full max-w-md space-y-8 px-4 py-12 sm:px-6 lg:px-8`
- Header text:
  - H1: `Set Up Workspace`
  - Description: `Set your company name and workspace slug to continue.`
- Card:
  - `rounded-xl border border-border/50 bg-card/50`
  - `p-5 sm:p-8`
  - `shadow-xl backdrop-blur-sm transition-all hover:shadow-2xl`
- Form uses shadcn components:
  - `Alert`, `AlertDescription`
  - `Button`
  - `Field`, `FieldGroup`, `FieldLabel`
  - `Input`
- Fields:
  - `Company Name`, id `companyName`, placeholder `Acme Corp`
  - `Workspace Slug`, id `slug`, placeholder `acme-corp`
  - Slug preview text: `URL slug preview: {normalizedSlug || '-'}`
- Submit button:
  - normal label: `Continue to Dashboard`
  - loading label: `Saving...`
  - `size="lg"`, `className="w-full"`

## Required Client State
Use these states:

```ts
const [companyName, setCompanyName] = useState('')
const [slug, setSlug] = useState('')
const [slugEdited, setSlugEdited] = useState(false)
const [loading, setLoading] = useState(false)
const [checking, setChecking] = useState(true)
const [error, setError] = useState('')
```

## Required Slug Logic
Client slugify must match backend-compatible output:

```ts
function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
```

Behavior:
- Typing company name auto-fills slug until user edits slug manually.
- `normalizedSlug = useMemo(() => slugify(slug), [slug])`.
- Submit uses `cleanName = companyName.trim()`.
- Submit uses `cleanSlug = slugify(slug || companyName)`.
- Client validation:
  - company name length less than 2 -> `Company name must be at least 2 characters`
  - slug length less than 3 -> `Slug must be at least 3 characters`

## Required API Flow
The frontend helper uses:

```ts
const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : 'http://localhost:3010/api'
```

Effective endpoints:

| Step | Endpoint | Method | Required |
|---|---|---|---|
| Bootstrap session/org | `/api/auth/context` | GET | `credentials: 'include'` |
| Complete onboarding | `/api/auth/onboarding` | POST | `credentials: 'include'`, JSON body |

Backend must implement this through `backend/modules/auth/API-CONTEXT-REFERENCE.md`. The endpoint is missing if `authModule` is not mounted inside backend `.group('/api', ...)`.

Do not call `/auth/context`. Do not call `/api/api/auth/context`. `VITE_API_URL` should be `http://localhost:3010`; `frontend/lib/organization.ts` appends `/api`.

Bootstrap behavior:
- Call `syncOrganizationContextFromSession()` on mount.
- If unauthenticated, redirect to `/login`.
- If `context.organization && !context.onboardingRequired`, redirect to `/dashboard`.
- If context fails for non-auth reasons, keep page open and let user submit.
- While checking, render `null`.

Submit behavior:
- POST body:

```json
{
  "companyName": "Acme Corp",
  "slug": "acme-corp"
}
```

- On success, persist organization context, then `navigate({ to: '/dashboard', replace: true })`.
- On error, display backend error or `Failed to complete onboarding`.

## Required Persistence
After success, `completeOrganizationOnboarding()` must persist:

```text
localStorage:
- scalechat_org_id
- scalechat_org_slug
- scalechat_org_name
- scalechat_app_slug
- scalechat_app_id

cookies:
- scalechat_org_id
- scalechat_org_slug
- scalechat_org_name
- scalechat_app_id
```

Cookies use `Path=/`, `Max-Age=2592000`, `SameSite=Lax`.

## Backend Contract
`POST /api/auth/onboarding` must:

- Require Better Auth session cookie or valid Bearer session token.
- Normalize company name by trimming and collapsing whitespace.
- Slugify slug/company name using lowercase letters, numbers, and hyphens.
- Reject company name shorter than 2 with HTTP 400.
- Reject invalid slug shorter than 3 or not matching lowercase slug pattern with HTTP 400.
- Return HTTP 409 when slug is already used.
- Create organization.
- Link organization to internal app.
- Create member row with role `owner`.
- Update user `app_id`, `organization_slug`, and `organization_name`.
- Update active organization on session.
- Seed default team and division:
  - team name: `Customer Service`
  - division name: `Customer Service`
  - division color: `#10B981`
- Return:

```json
{
  "success": true,
  "onboardingRequired": false,
  "organization": {
    "id": "org_uuid",
    "name": "Acme Corp",
    "slug": "acme-corp",
    "appId": "internal_app_uuid",
    "appPublicId": "public_app_id"
  }
}
```

## Contoh HTML
Use this as static HTML structure reference for visual parity. Convert to React + shadcn components in implementation.

```html
<div class="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/5">
  <div class="mx-auto w-full max-w-md space-y-8 px-4 py-12 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-2xl font-bold tracking-tight">Set Up Workspace</h1>
      <p class="text-muted-foreground mt-1 text-sm">
        Set your company name and workspace slug to continue.
      </p>
    </div>

    <div class="text-card-foreground rounded-xl border border-border/50 bg-card/50 p-5 shadow-xl backdrop-blur-sm transition-all hover:shadow-2xl sm:p-8">
      <form class="flex flex-col gap-6">
        <div class="grid gap-6">
          <div class="grid gap-2">
            <label for="companyName" class="text-sm font-medium leading-none">Company Name</label>
            <input
              id="companyName"
              required
              placeholder="Acme Corp"
              class="bg-background flex h-9 w-full rounded-md border border-input px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
            />
          </div>

          <div class="grid gap-2">
            <label for="slug" class="text-sm font-medium leading-none">Workspace Slug</label>
            <input
              id="slug"
              required
              placeholder="acme-corp"
              class="bg-background flex h-9 w-full rounded-md border border-input px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
            />
            <p class="text-muted-foreground mt-2 text-xs">
              URL slug preview: <strong>acme-corp</strong>
            </p>
          </div>

          <button class="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50">
            Continue to Dashboard
          </button>
        </div>
      </form>
    </div>
  </div>
</div>
```

Error state inserts this block above the first field:

```html
<div role="alert" class="rounded-lg border border-destructive/50 px-4 py-3 text-sm text-destructive">
  <p>Company name must be at least 2 characters</p>
</div>
```

## Acceptance Checklist
- [x] `/onboarding` renders no sidebar, no topbar, no bottom nav.
- [x] Checking state returns `null`.
- [x] Unauthenticated user redirects to `/login`.
- [x] User with existing organization redirects to `/dashboard`.
- [x] New authenticated user sees the exact two-field form.
- [x] Company name auto-generates slug until slug is manually edited.
- [x] Submit calls `/api/auth/onboarding`, not root `/auth/onboarding`.
- [x] Request uses `credentials: 'include'`.
- [x] Success persists org/app context to localStorage and cookies.
- [x] Success redirects to `/dashboard`.
- [x] UI uses global Tailwind/shadcn tokens, no custom palette.

## Design Token
- Use canonical tokens from `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, `--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--border`.
- Do not invent a separate onboarding palette. Use `primary/5`, `background`, `card/50`, `border/50`, `muted-foreground`, `destructive`, and `primary`.

## Design System
- Use shadcn/Radix form primitives and OpenCRM global styling.
- Onboarding is part of public auth pages, so it does not use `ocm-shell`, Sidebar, TopBar, or BottomNav.
- Match login/register public card rhythm: centered `max-w-md`, glass card, subtle primary gradient, concise form.

## Implementation Status
### Selesai
- [x] UI contract documented.
- [x] API contract documented.
- [x] Static HTML example documented.

### Belum / pending
- Tidak ada item pending.
