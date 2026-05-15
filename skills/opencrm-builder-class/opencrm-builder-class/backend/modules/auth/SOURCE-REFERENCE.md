# Source Reference — Backend Auth Module

Scope:

```text
apps/backend/src/auth.ts
apps/backend/src/modules/auth/index.ts
apps/backend/src/plugins/app-context.ts
```

Use `OPENCLAW.md section 9` as the full contract. This file gives the source shape.

## `src/auth.ts`
Canonical source shape:

```ts
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { Elysia } from 'elysia'
import prisma from './lib/prisma'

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

export const betterAuthPlugin = new Elysia({ name: 'better-auth' }).mount((request) => auth.handler(request))
```

The actual handler should accept only `GET` and `POST`; return 405 for other methods.

## `modules/auth/index.ts`
Required routes:

```text
GET  /api/auth/context
POST /api/auth/onboarding
GET  /api/auth/me
POST /api/auth/logout
```

Read `backend/modules/auth/API-CONTEXT-REFERENCE.md` before implementing onboarding auth. It contains the exact mount rule that prevents missing `/api/auth/context`.

Important mount rule:

```ts
// apps/backend/src/index.ts
.group('/api', (app) =>
  app
    .use(authModule) // required: creates /api/auth/context and /api/auth/onboarding
    .use(userModule)
    // remaining modules...
)
```

If `authModule` is not mounted inside `.group('/api', ...)`, onboarding will fail with missing endpoint `/api/auth/context`.

Session resolution source shape:

```ts
async function getAuthenticatedSessionUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null)
  const userId = String(session?.user?.id || '').trim()
  if (userId) return prisma.users.findUnique({ where: { id: userId } })

  const bearerToken = getBearerTokenFromHeader(request)
  if (!bearerToken) return null
  return getSessionUserFromToken(bearerToken)
}
```

Context route shape:

```ts
.get('/context', async ({ request, set }) => {
  const sessionUser = await getAuthenticatedSessionUser(request)
  if (!sessionUser) {
    set.status = 401
    return { success: false, error: 'Unauthorized' }
  }
  const context = await resolveWorkspaceContextForUser(sessionUser.id)
  const organization = context?.organization || null
  return { success: true, onboardingRequired: !organization, organization }
})
```

Onboarding must create or link:

```text
organization
apps
member role owner
users.app_id
users.organization_slug
users.organization_name
session.activeOrganizationId
default team: Customer Service
default division: Customer Service
default division color: #10B981
```

Onboarding validation:

```text
companyName = trim and collapse whitespace
slug = lowercase slugified body.slug || companyName
companyName length < 2 -> 400 Company name must be at least 2 characters
slug length < 3 or invalid pattern -> 400 Slug must be at least 3 characters and only contain lowercase letters, numbers, and hyphens
duplicate slug -> 409 Organization slug is already used
```

Success response:

```ts
{
  success: true,
  onboardingRequired: false,
  organization: {
    id,
    name,
    slug,
    appId,
    appPublicId,
  },
}
```

## `plugins/app-context.ts`
Resolution order:

```text
Bearer token -> session.token -> userId
Better Auth cookie -> auth.api.getSession -> userId
users.app_id -> apps.id
organization/member fallback -> ensureOrganizationAppLink -> users.app_id
x-app-id / x-app-secret / x-api-key fallback
```

Return shape:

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

## Do Not Improvise
- Do not make login/register call `/api/auth/login` from frontend.
- Do not store only cookies; keep `scalechat_token` mirror for Authorization header.
- Do not skip onboarding app link.

## Design Token
Auth returns semantic errors only. UI renders errors via shadcn Alert.

## Design System
Login/register pages render Better Auth errors with the same field/card design in `frontend/UI-REFERENCE.md`.
