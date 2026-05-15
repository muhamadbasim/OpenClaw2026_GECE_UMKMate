# Source Reference — Backend Folder

Scope: `apps/backend/`

This is the canonical backend source shape. Exact split backend references are available in `backend/reference/` and currently cover 256 backend text source/config/test files from the 2026-05-13 `opencrm-app` snapshot.

Before implementing backend files, OpenClaw must read:

```text
backend/reference/INDEX.md
backend/reference/BACKEND-SOURCE-MANIFEST.json
```

Then open the matching `backend/reference/files/*.md` file for each target output file and preserve imports, route contracts, env variable names, Prisma access patterns, queue names, and response shapes.

## Root App Pattern
`apps/backend/src/index.ts` must:

- load `.env` from backend folder, then workspace root
- build one Elysia app
- configure CORS with credentials
- mount Better Auth before app context
- mount `/api` and `/api/v1`
- export `type App = typeof app`

Canonical plugin order:

```ts
export const app = new Elysia()
  .use(cors({ credentials: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'] }))
  .use(betterAuthPlugin)
  .use(openapiPlugin)
  .use(IS_API_MODE ? socketPlugin : (app) => app)
  .use(appContext)
  .get('/health', () => ({ status: 'healthy', timestamp: new Date().toISOString(), version: '2.0.0' }))
  .group('/api', (app) =>
    app
      .use(authModule) // required for /api/auth/context and /api/auth/onboarding
      .use(userModule)
      .use(conversation)
      .use(message)
  )
  .group('/api/v1', (app) =>
    app
      .use(userModule)
      .use(conversation)
      .use(message)
  )
```

Do not mount app modules before `betterAuthPlugin` and `appContext`.

Critical onboarding rule: `/api/auth/context` exists only when `authModule` is mounted under `.group('/api', ...)`. Root Better Auth `/auth/*` alone is not enough.

## CORS Contract
Allowed origins must include:

```text
FRONTEND_URL from env
TUNNEL_FE_HOST from env
https://app.opencrm.chat
https://opencrm.chat
http://localhost:5173
http://localhost:3000
http://localhost:3005
http://localhost:3006
http://localhost:3309
```

Allowed headers:

```text
Content-Type
Authorization
x-business-id
x-api-key
DNT
x-app-id
x-app-secret
x-org-slug
```

## Better Auth
Use `OPENCLAW.md section 9` for exact auth behavior. Backend auth source lives in:

```text
apps/backend/src/auth.ts
apps/backend/src/modules/auth/index.ts
apps/backend/src/plugins/app-context.ts
```

## Module Mounting Shape
Core imports from `./modules` and `./plugins`:

```ts
import { authModule, userModule, conversation, message, contact, customer, commerce } from './modules'
import { appContext, betterAuthPlugin, openapiPlugin, socketPlugin } from './plugins'
```

`/api` and `/api/v1` should mount the same public contract where documented.

## Worker/Scheduler Mode
Use `APP_MODE=api|worker|scheduler`.

- API mode starts HTTP/Elysia + Socket.IO plugin.
- Worker/scheduler mode should not mount frontend behavior.
- Workers live in `apps/backend/src/workers/index.ts`.

## Baileys / WhatsApp Provider Contract
Current backend parity includes the non-official Baileys bridge:

```text
apps/backend/src/modules/whatsapp/baileys-runtime.ts -> backend/reference/files/209__src_modules_whatsapp_baileys-runtime.ts.md
apps/backend/src/modules/whatsapp/baileys-service-client.ts -> backend/reference/files/210__src_modules_whatsapp_baileys-service-client.ts.md
apps/backend/src/modules/whatsapp/baileys-storage.ts -> backend/reference/files/211__src_modules_whatsapp_baileys-storage.ts.md
apps/backend/src/modules/whatsapp/webhook-config.ts -> backend/reference/files/216__src_modules_whatsapp_webhook-config.ts.md
apps/backend/src/modules/webhook/index.ts -> backend/reference/files/201__src_modules_webhook_index.ts.md
```

Preserve `BAILEYS_PROVIDER_WEBHOOK_URL`, `BAILEYS_PROVIDER_WEBHOOK_PATH`, `BAILEYS_SERVICE_URL`, `BAILEYS_SERVICE_INTERNAL_TOKEN`, `/api/v1/whatsapp-channels/baileys*`, and `/api/v1/webhooks/whatsapp/baileys`.

## Do Not Improvise
- Do not replace Elysia with Express/Fastify.
- Do not replace Better Auth with handwritten auth.
- Do not remove `/api/v1` mirrors where documented.
- Do not skip `appContext`; module handlers depend on `resolvedAppId`, `userId`, and org/app context.

## Design Token
Backend does not render UI. It supports frontend tokens by returning stable semantic data: `success`, `warning`, `danger`, `neutral`, timestamps, ids, labels, and status strings.

## Design System
Backend responses must be predictable enough for OpenCRM UI components from `frontend/UI-REFERENCE.md`.
