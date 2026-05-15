# API Context Reference - Auth + Onboarding

This file exists because onboarding will fail if `/api/auth/context` is missing.

OpenClaw must create both surfaces:

```text
Root Better Auth surface:
POST /auth/sign-in/email
POST /auth/sign-up/email

App API auth surface:
GET  /api/auth/context
POST /api/auth/onboarding
GET  /api/auth/me
POST /api/auth/logout
```

Do not confuse them. Login/register use root `/auth/*`. Onboarding uses `/api/auth/*`.

## Required Mount In `apps/backend/src/index.ts`
`authModule` has prefix `/auth`, so it only becomes `/api/auth/context` when mounted inside `.group('/api', ...)`.

Required source shape:

```ts
import {
  authModule,
  userModule,
  conversation,
  message,
  contact,
  customer,
  // other modules...
} from './modules'
import {
  appContext,
  betterAuthPlugin,
  openapiPlugin,
  socketPlugin,
} from './plugins'

export const app = new Elysia()
  .use(cors({
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-business-id',
      'x-api-key',
      'DNT',
      'x-app-id',
      'x-app-secret',
      'x-org-slug',
    ],
  }))
  .use(betterAuthPlugin)
  .use(openapiPlugin)
  .use(IS_API_MODE ? socketPlugin : (app) => app)
  .use(appContext)
  .get('/health', () => ({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
  }))
  .group('/api', (app) =>
    app
      .use(authModule) // required: creates /api/auth/context and /api/auth/onboarding
      .use(userModule)
      .use(conversation)
      .use(message)
      .use(contact)
      .use(customer)
      // mount remaining API modules after authModule
  )
```

Critical: if `.use(authModule)` is missing inside `.group('/api', ...)`, frontend onboarding will throw missing endpoint for `/api/auth/context`.

## Required `authModule`
`apps/backend/src/modules/auth/index.ts` must export:

```ts
export const authModule = new Elysia({ prefix: '/auth', tags: ['Authority'] })
```

When mounted under `/api`, this creates `/api/auth/*`.

## Required Helpers
```ts
function getBearerTokenFromHeader(request: Request): string | null {
  const rawAuthHeader = request.headers.get('authorization')
  if (!rawAuthHeader) return null

  const trimmed = String(rawAuthHeader).trim()
  if (!trimmed) return null

  if (trimmed.toLowerCase().startsWith('bearer ')) {
    return trimmed.slice(7).trim() || null
  }

  return trimmed || null
}

async function getSessionUserFromToken(token: string) {
  const session = await prisma.session.findUnique({
    where: { token },
    select: {
      userId: true,
      expiresAt: true,
    },
  })

  if (!session) return null
  if (session.expiresAt && session.expiresAt < new Date()) return null

  return prisma.users.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      app_id: true,
      organization_name: true,
      organization_slug: true,
    },
  })
}

async function getAuthenticatedSessionUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null)
  const userId = String(session?.user?.id || '').trim()
  if (userId) {
    return prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        app_id: true,
        organization_name: true,
        organization_slug: true,
      },
    })
  }

  const bearerToken = getBearerTokenFromHeader(request)
  if (!bearerToken) return null

  return getSessionUserFromToken(bearerToken)
}
```

## Required Workspace Context Resolution
`resolveWorkspaceContextForUser(userId)` must return `{ organization }` or `null`.

Resolution order:

```text
1. users.app_id -> organization.appId -> apps.id/app_id
2. users.organization_slug -> organization.slug -> apps link
3. member table fallback -> first organization for user -> apps link
4. legacy users.app_id fallback when no organization row exists
```

When an organization is found, call `ensureOrganizationAppLink(...)`, then update:

```text
users.app_id
users.organization_slug
users.organization_name
```

Returned organization shape:

```ts
{
  id: organization.id,
  name: resolvedOrgName,
  slug: resolvedOrgSlug,
  appId: app.id,
  appPublicId: app.app_id,
}
```

## Required `GET /api/auth/context`
The route is written as `.get('/context', ...)` because `authModule` already has prefix `/auth`.

```ts
.get('/context', async ({ request, set }) => {
  const sessionUser = await getAuthenticatedSessionUser(request)
  if (!sessionUser) {
    set.status = 401
    return { success: false, error: 'Unauthorized' }
  }

  const context = await resolveWorkspaceContextForUser(sessionUser.id)
  const organization = context?.organization || null

  return {
    success: true,
    onboardingRequired: !organization,
    organization,
  }
})
```

Required success shape:

```json
{
  "success": true,
  "onboardingRequired": true,
  "organization": null
}
```

or:

```json
{
  "success": true,
  "onboardingRequired": false,
  "organization": {
    "id": "org_uuid",
    "name": "Workspace",
    "slug": "workspace",
    "appId": "internal_app_uuid",
    "appPublicId": "public_app_id"
  }
}
```

Required unauthorized shape:

```json
{
  "success": false,
  "error": "Unauthorized"
}
```

## Required `POST /api/auth/onboarding`
```ts
.post(
  '/onboarding',
  async ({ body, request, set }) => {
    const sessionUser = await getAuthenticatedSessionUser(request)
    if (!sessionUser) {
      set.status = 401
      return { success: false, error: 'Unauthorized' }
    }

    const companyName = normalizeCompanyName(body.companyName)
    const slug = slugifyCompanySlug(body.slug || companyName)

    if (companyName.length < 2) {
      set.status = 400
      return { success: false, error: 'Company name must be at least 2 characters' }
    }

    if (slug.length < 3 || !isValidCompanySlug(slug)) {
      set.status = 400
      return {
        success: false,
        error:
          'Slug must be at least 3 characters and only contain lowercase letters, numbers, and hyphens',
      }
    }

    const existingContext = await resolveWorkspaceContextForUser(sessionUser.id)
    if (existingContext?.organization?.appId) {
      await ensureDefaultTeamAndDivision(prisma, {
        appId: existingContext.organization.appId,
        userId: sessionUser.id,
      }).catch((error) =>
        console.error('[AUTH ONBOARDING DEFAULT SEED ERROR]', error),
      )

      return {
        success: true,
        onboardingRequired: false,
        organization: existingContext.organization,
      }
    }

    // Then create organization, ensure app link, create owner member,
    // update users/session, seed default team/division, and return organization.
  },
  {
    body: t.Object({
      companyName: t.String(),
      slug: t.Optional(t.String()),
    }),
  },
)
```

## Frontend Call Contract
`apps/frontend/src/lib/organization.ts` must append `/api` to `VITE_API_URL`.

```ts
const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : 'http://localhost:3010/api'

await fetch(`${API_BASE}/auth/context`, {
  credentials: 'include',
})

await fetch(`${API_BASE}/auth/onboarding`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ companyName, slug }),
})
```

Effective paths:

```text
GET  /api/auth/context
POST /api/auth/onboarding
```

Do not set `VITE_API_URL` to a value that already ends in `/api`; use `http://localhost:3010`, not `http://localhost:3010/api`.

## Common Missing Endpoint Causes
- `authModule` created but not mounted inside `.group('/api', ...)`.
- Frontend calls `/auth/context` instead of `/api/auth/context`.
- Frontend calls `/api/api/auth/context` because `VITE_API_URL` already includes `/api`.
- Backend only implements Better Auth root `/auth/*` and skips app API auth module.
- CORS does not allow credentials or required auth headers.

## Acceptance Checklist
- [x] `apps/backend/src/modules/auth/index.ts` exports `authModule`.
- [x] `authModule` has prefix `/auth`.
- [x] `apps/backend/src/index.ts` mounts `.use(authModule)` inside `.group('/api', ...)`.
- [x] `GET /api/auth/context` returns 401 JSON when not authenticated.
- [x] `GET /api/auth/context` returns `onboardingRequired: true` for authenticated user with no organization.
- [x] `POST /api/auth/onboarding` creates organization/app/member/team/division and returns organization.
- [x] `apps/frontend/src/lib/organization.ts` calls `/api/auth/context` and `/api/auth/onboarding` with `credentials: 'include'`.

## Design Token
Backend API returns semantic status and error strings only; frontend renders them with shadcn Alert and OpenCRM tokens.

## Design System
This API supports the onboarding public auth-page UI documented in `frontend/routes/onboarding/blueprint.md`.
