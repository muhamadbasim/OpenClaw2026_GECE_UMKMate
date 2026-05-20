# OPENCLAW — Single Start File For OpenCRM

OpenClaw: baca file ini dulu dan jadikan file ini sebagai kontrak utama. File lain adalah reference detail, bukan prompt terpisah untuk siswa.

Goal rebuild: hasil akhir harus replicate OpenCRM di `opencrm-app` sedekat mungkin secara struktur, behavior, auth, API, dan UI screenshot scope, tanpa memberi full source repo mentah ke siswa.

Snapshot parity: exact source references in this builder were regenerated on 2026-05-13 from `/Users/triasjaya/Sites/opencrm/opencrm-app`, including current uncommitted/untracked source files but excluding secrets, `.env`, runtime logs, build output, generated Prisma client, `.tanstack`, `.output`, `dist`, `node_modules`, test-results, and binary assets.

## 0. One Prompt For Students
Siswa cukup kasih instruksi ini setelah upload zip:

```text
Kalau zip belum diekstrak, unzip opencrm-builder-class.zip ke /home/openclaw.
Kalau /home/openclaw/opencrm-builder-class sudah ada, replace dengan isi zip baru.
Jangan hapus /home/openclaw/.openclaw/workspace/opencrm-app kecuali saya minta reset app.
Baca /home/openclaw/opencrm-builder-class/OPENCLAW.md dulu.
Kerjakan OpenCRM ke /home/openclaw/.openclaw/workspace/opencrm-app.
Kalau saya bilang "lanjut", kerjakan gate berikutnya.
Kalau saya bilang "progress", laporkan gate aktif, file yang sudah dibuat, file yang kurang, dan command yang masih dilarang.
Jangan lint/build/test/dev/start/smoke sebelum source parity selesai.
```

## 0.1 Zip Replace Rule
If the builder class arrives as a zip:

1. Check whether `/home/openclaw/opencrm-builder-class` exists.
2. If it exists, replace only that builder-class folder with the new zip content.
3. Do not delete `/home/openclaw/.openclaw/workspace/opencrm-app` unless the user explicitly asks to reset generated app work.
4. After unzip/replace, read this file again from the fresh folder.

## 0.2 GCLAW No-Sudo Mode
For GCLAW rootless containers, use the `Gclaw/` folder and this launcher:

```bash
OPENCRM_FRONTEND_DOMAIN=<frontend-domain>
OPENCRM_BACKEND_DOMAIN=<backend-domain>
OPENCRM_SOCKET_DOMAIN=<frontend-domain>
OPENCRM_SOCKET_PUBLIC_PATH=/socket-io
OPENCRM_CLOUDFLARE_TUNNEL_TOKEN=<cloudflare-tunnel-token>
npm run openclaw:gclaw
```

GCLAW containers do not have sudo. In this mode:

- Do not try privileged system install/service commands, Certbot, or privileged Nginx writes.
- First try workspace-local/rootless PostgreSQL 18 and Redis with `micromamba` + `conda-forge`.
- Ask for `DATABASE_URL` / `REDIS_URL` only if local fallback fails or pgvector remains unavailable.
- Public routing is Cloudflare Tunnel -> `127.0.0.1:8080` -> rootless OpenCRM proxy.
- Recommended hostname layout: `crm.domain.com` for frontend + Socket.IO, `api.domain.com` for backend.
- Public progress is available at `https://<frontend-domain>/__gclaw` and `https://<backend-domain>/__gclaw`.
- Update blueprint build milestones with `npm run gclaw:progress -- start|done|block <milestone-id> [detail]`.

## 1. Non-Negotiable Rules
1. Jangan tulis generated app code ke builder class. Tulis hanya ke `$OPENCRM_APP`.
2. Jangan lint, build, test, dev, start server, atau browser smoke sebelum source tree parity selesai.
3. Login/register wajib lewat Better Auth root endpoints:
   - `POST /auth/sign-in/email`
   - `POST /auth/sign-up/email`
4. Auth request wajib `credentials: 'include'`.
5. Backend wajib mount `authModule` inside `.group('/api', ...)` so `GET /api/auth/context` and `POST /api/auth/onboarding` exist.
6. Frontend wajib menyimpan `scalechat_token` jika dikembalikan, dan wajib menyimpan `scalechat_user`.
7. Org/app context wajib sync lewat `GET /api/auth/context`, lalu disimpan ke localStorage dan cookies.
8. Tailwind CSS v4 wajib aktif: `@tailwindcss/vite`, `@import "tailwindcss";`, `shadcn/tailwind.css`, Geist font.
9. Sidebar hanya boleh menu screenshot scope. Jangan tampilkan Metrics, Analytics, Developers, Apps, Integration, Help, Pipeline.
10. Gunakan split source references sebagai canonical shape, bukan full source dump.
11. Jika dokumen konflik, urutan prioritas: file ini -> folder `SOURCE-REFERENCE.md` -> `frontend/NAVIGATION-SCOPE.md` -> API/DB/state docs.

## 2. Workspace
```bash
export OPENCRM_BUILDER_CLASS=/home/openclaw/opencrm-builder-class
export OPENCRM_APP=/home/openclaw/.openclaw/workspace/opencrm-app
mkdir -p "$OPENCRM_APP"
```

Rules:
- Read docs/contracts from `$OPENCRM_BUILDER_CLASS`.
- Write generated app only under `$OPENCRM_APP`.
- Keep builder class and generated app separated.

## 3. Low-Effort Commands
When user says `lanjut`:
1. Identify current gate.
2. Work only the next unfinished gate.
3. Create/update files for that gate.
4. Stop before forbidden commands.
5. End with:

```text
Gate:
Status:
File dibuat/diubah:
Berikutnya: ketik "lanjut"
```

When user says `progress`:

```text
Gate aktif:
Selesai:
Kurang:
Command yang masih dilarang:
Langkah berikutnya:
```

## 4. Gate Order
1. Toolchain verified.
2. Read this `OPENCLAW.md`.
3. Read folder-level `SOURCE-REFERENCE.md` files for the folder being implemented.
4. Scaffold repo and source tree under `$OPENCRM_APP`.
5. Source parity complete from section 8.
6. Env examples copied and local env filled.
7. PostgreSQL + pgvector and Redis running.
8. DB schema imported from `database/schema.sql`.
9. Prisma client generated.
10. Core seed executed.
11. Better Auth login/register/context parity implemented.
12. Backend API contract implemented.
13. Frontend screenshot scope implemented.
14. Realtime/state/pipeline parity reviewed.
15. Only then run lint/build/test/dev/smoke.

## 5. Forbidden Before Source Parity
Do not run:

```text
bun run lint
bunx biome
tsc --noEmit
bun run build:*
vite build
bun test
bun run test
bun run dev:*
bun run start:*
./run-backend.sh
./run-frontend.sh
browser smoke test
```

Allowed early:
- read docs
- create/edit implementation files
- install prerequisites/dependencies
- start local Postgres/Redis
- import database only at DB gate
- read-only `find`, `test -f`, `rg`

## 6. Required Toolchain
| Tool | Required |
|---|---|
| Git | yes |
| Node.js 20+ with npm/npx | yes |
| Bun 1.1+ | yes |
| PostgreSQL 15+ with pgvector | yes |
| PostgreSQL client tools | yes |
| Redis 7+ | yes |
| Docker | recommended |

Ports:

| Service | Port |
|---|---:|
| Backend API | 3010 |
| Socket.IO | 3011 |
| Frontend | 3005 |
| PostgreSQL | 5432 |
| Redis | 6379 |

GCLAW public/rootless proxy:

| Service | Port |
|---|---:|
| Rootless proxy + public progress | 8080 |

## 7. Source Reference Map
Use exact source references first, then folder-level explanatory references if implementation intent is unclear.

Exact root/deploy/config source:

```text
reference/source/INDEX.md
reference/source/ROOT-SOURCE-MANIFEST.json
reference/source/files/*.md
```

Exact backend source:

```text
backend/reference/INDEX.md
backend/reference/BACKEND-SOURCE-MANIFEST.json
backend/reference/files/*.md
```

Exact frontend source:

```text
frontend/reference/INDEX.md
frontend/reference/FRONTEND-SOURCE-MANIFEST.json
frontend/reference/files/*.md
```

Then use these references instead of asking the student for more prompts:

```text
backend/SOURCE-REFERENCE.md
backend/modules/SOURCE-REFERENCE.md
backend/modules/auth/SOURCE-REFERENCE.md
database/SOURCE-REFERENCE.md
frontend/SOURCE-REFERENCE.md
frontend/routes/SOURCE-REFERENCE.md
frontend/routes/_app/SOURCE-REFERENCE.md
frontend/routes/login/SOURCE-REFERENCE.md
frontend/routes/register/SOURCE-REFERENCE.md
frontend/routes/onboarding/SOURCE-REFERENCE.md
frontend/components/SOURCE-REFERENCE.md
frontend/components/opencrm/SOURCE-REFERENCE.md
frontend/lib/SOURCE-REFERENCE.md
shared/SOURCE-REFERENCE.md
```

Exact source build rule:
1. Read `reference/source/INDEX.md`, `backend/reference/INDEX.md`, and `frontend/reference/INDEX.md` before implementing matching files.
2. For every output file, find the matching reference entry and SHA in the relevant manifest.
3. Recreate the output file under `$OPENCRM_APP`.
4. Preserve class names, route behavior, API calls, localStorage/cookie keys, imports, and component structure from the reference.
5. Still enforce `frontend/NAVIGATION-SCOPE.md`: hidden compatibility routes may exist, but sidebar/BottomNav only show screenshot menu items.

Archived root references live in:

```text
reference/root/
```

Use archived root references only when deeper explanation is needed.

## 8. Source Tree Parity
Before any lint/build/dev/test, `$OPENCRM_APP` must have this source shell.

Root:

```text
package.json
bun.lock
bunfig.toml
tsconfig.json
biome.json
.gitignore
.dockerignore
.env.example
Dockerfile
run-backend.sh
run-frontend.sh
apps/backend/package.json
apps/backend/tsconfig.json
apps/backend/prisma.config.ts
apps/backend/.env.example
apps/backend/Dockerfile
apps/frontend/package.json
apps/frontend/tsconfig.json
apps/frontend/vite.config.ts
apps/frontend/components.json
apps/frontend/.env.example
apps/frontend/Dockerfile
```

Frontend critical files:

```text
apps/frontend/src/styles.css
apps/frontend/src/router.tsx
apps/frontend/src/vite-env.d.ts
apps/frontend/src/routes/__root.tsx
apps/frontend/src/routes/index.tsx
apps/frontend/src/routes/login.tsx
apps/frontend/src/routes/register.tsx
apps/frontend/src/routes/onboarding.tsx
apps/frontend/src/routes/privacy.tsx
apps/frontend/src/routes/terms.tsx
apps/frontend/src/routes/invoice/$token.tsx
apps/frontend/src/routes/payment/success.tsx
apps/frontend/src/routes/_app.tsx
apps/frontend/src/routes/_app/dashboard.tsx
apps/frontend/src/routes/_app/chat.tsx
apps/frontend/src/routes/_app/conversations/$conversationId.tsx
apps/frontend/src/routes/_app/handover.tsx
apps/frontend/src/routes/_app/orders.tsx
apps/frontend/src/routes/_app/customers/index.tsx
apps/frontend/src/routes/_app/customers/$customerId.tsx
apps/frontend/src/routes/_app/products.tsx
apps/frontend/src/routes/_app/broadcast.tsx
apps/frontend/src/routes/_app/flows.tsx
apps/frontend/src/routes/_app/flows/$flowId.tsx
apps/frontend/src/routes/_app/ai.tsx
apps/frontend/src/routes/_app/ai-agents.tsx
apps/frontend/src/routes/_app/ai-agents/$agentId.tsx
apps/frontend/src/routes/_app/knowledge.tsx
apps/frontend/src/routes/_app/settings.tsx
apps/frontend/src/routes/_app/channels/whatsapp.tsx
apps/frontend/src/components/Sidebar.tsx
apps/frontend/src/components/BottomNav.tsx
apps/frontend/src/components/TopBar.tsx
apps/frontend/src/components/opencrm/opencrm.css
apps/frontend/src/components/opencrm/shared.tsx
apps/frontend/src/components/whatsapp/WhatsAppConnectModal.tsx
apps/frontend/src/components/whatsapp/WhatsAppProviderBadge.tsx
apps/frontend/src/lib/opencrm-navigation.ts
apps/frontend/src/lib/role-access.ts
apps/frontend/src/lib/api.ts
apps/frontend/src/lib/server.ts
apps/frontend/src/lib/socket.ts
apps/frontend/src/lib/organization.ts
apps/frontend/src/lib/utils.ts
apps/frontend/src/hooks/use-mobile.ts
apps/frontend/src/hooks/useTimezone.ts
apps/frontend/src/types/pg.d.ts
```

Backend critical files:

```text
apps/backend/src/index.ts
apps/backend/src/auth.ts
apps/backend/src/lib/better-auth-credentials.ts
apps/backend/src/lib/prisma.ts
apps/backend/src/lib/redis.ts
apps/backend/src/lib/queue.ts
apps/backend/src/lib/realtime.ts
apps/backend/src/lib/realtime-emitter.ts
apps/backend/src/lib/organization-app.ts
apps/backend/src/plugins/index.ts
apps/backend/src/plugins/app-context.ts
apps/backend/src/plugins/openapi.ts
apps/backend/src/plugins/socket.ts
apps/backend/src/workers/index.ts
apps/backend/src/modules/index.ts
apps/backend/src/modules/auth/index.ts
apps/backend/prisma/schema.prisma
apps/backend/prisma/seed.ts
```

Hidden compatibility route files may exist but must not be visible nav:

```text
analytics.tsx
metrics.tsx
pipeline.tsx
help.tsx
integration.tsx
team.tsx
templates.tsx
product-stock.tsx
outbound.tsx
apps/*
developers/*
```

## 9. Better Auth Parity
Backend `apps/backend/src/auth.ts` must:
- use `betterAuth`
- use `prismaAdapter(prisma, { provider: 'postgresql' })`
- set `basePath: '/auth'`
- map user model to `users`
- map fields `image -> avatar_url`, `createdAt -> created_at`, `updatedAt -> updated_at`
- set session/account/verification model names
- enable email/password
- auto sign in after registration
- trust `http://localhost:3005`

Frontend login:

```ts
const AUTH_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/auth`
  : 'http://localhost:3010/auth'

await fetch(`${AUTH_BASE}/sign-in/email`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ email, password }),
})
```

On login success:

```ts
if (data?.token) localStorage.setItem('scalechat_token', data.token)
localStorage.setItem('scalechat_user', JSON.stringify(data.user))
const context = await syncOrganizationContextFromSession()
navigate({ to: context.onboardingRequired || !context.organization ? '/onboarding' : '/dashboard', replace: true })
```

Frontend register:

```ts
await fetch(`${AUTH_BASE}/sign-up/email`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ email, password, name }),
})
```

On register success:

```ts
if (signupData?.token) localStorage.setItem('scalechat_token', signupData.token)
localStorage.setItem('scalechat_user', JSON.stringify({ id: signupData.user?.id, name, email }))
const context = await syncOrganizationContextFromSession()
navigate({ to: context.onboardingRequired || !context.organization ? '/onboarding' : '/dashboard', replace: true })
```

Org context storage:

```text
localStorage:
scalechat_token
scalechat_user
scalechat_org_id
scalechat_org_slug
scalechat_org_name
scalechat_app_slug
scalechat_app_id

cookies:
scalechat_org_id
scalechat_org_slug
scalechat_org_name
scalechat_app_id
```

`syncOrganizationContextFromSession()` calls:

```text
GET /api/auth/context
credentials: include
```

Onboarding uses app API endpoints, not root Better Auth endpoints:

```text
GET /api/auth/context
POST /api/auth/onboarding
credentials: include
body: { companyName: string, slug: string }
success: persist scalechat_org_id, scalechat_org_slug, scalechat_org_name, scalechat_app_slug, scalechat_app_id, then navigate /dashboard
```

Backend mount required for these endpoints:

```ts
.group('/api', (app) =>
  app
    .use(authModule)
    // then other modules
)
```

Read `backend/modules/auth/API-CONTEXT-REFERENCE.md` before implementing auth/onboarding. If `GET /api/auth/context` is missing, the generated backend is not complete.

Onboarding UI must follow `frontend/routes/onboarding/blueprint.md` and `frontend/routes/onboarding/SOURCE-REFERENCE.md`: centered public auth page, H1 `Set Up Workspace`, description `Set your company name and workspace slug to continue.`, fields `Company Name` and `Workspace Slug`, slug preview, button `Continue to Dashboard`.

API headers after login:

```text
Authorization: Bearer <scalechat_token>
X-Org-Slug: <scalechat_org_slug>
X-App-Id: <scalechat_app_id>
X-App-Secret: optional
```

## 10. Frontend Sidebar Scope
Visible sidebar only:

```text
Operasional:
- Dashboard -> /dashboard
- Inbox -> /chat
- Handover -> /handover
- Orders -> /orders

Data:
- Pelanggan -> /customers
- Products -> /products

Outreach:
- Broadcast -> /broadcast

Otomasi:
- Workflow -> /flows
- AI Agents -> /ai-agents
- AI Playground -> /ai
- Knowledge Base -> /knowledge
- Settings -> /settings
```

Do not show:

```text
Metrics
Analytics
Developers
Apps
Integration
Help
Pipeline
```

`opencrm-navigation.ts` must be the only nav source. Active detection must match exact path or child path, e.g. `pathname === item.path || pathname.startsWith(`${item.path}/`)`. Active item class:

```text
bg-primary/15 text-primary
```

Inactive item class:

```text
text-muted-foreground hover:bg-muted hover:text-foreground
```

BottomNav mobile shortcuts:

```ts
const preferred = ['/dashboard', '/chat', '/customers', '/flows']
```

## 11. Tailwind And Design Tokens
`apps/frontend/src/styles.css` must start:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/geist";
```

Required:
- OKLCH CSS variables
- `@theme inline`
- Geist Variable font
- shadcn css variables
- sidebar tokens

`apps/frontend/src/routes/_app.tsx` must import:

```ts
import '@/components/opencrm/opencrm.css'
```

Protected shell class:

```text
ocm-shell flex h-screen overflow-hidden bg-background text-foreground
```

Page class:

```text
ocm-page
```

Use OpenCRM classes:

```text
ocm-card
ocm-btn
ocm-tag
ocm-grid-2
ocm-grid-3
ocm-grid-4
ocm-table
ocm-progress-track
```

## 12. Backend Source Shape
`apps/backend/src/index.ts` plugin order. **NOTE**: the `/api/v1` group below is an *abbreviated illustration*. The canonical byte-exact source (snapshot 2026-05-13, SHA `159f4101…`) **does NOT mirror `authModule` under `/api/v1`** — only `userModule, conversation, message` are mirrored there. Frontend always uses `/api/auth/*`, never `/api/v1/auth/*`. See `backend/reference/files/053__src_index.ts.md` for the byte-exact form. (Doc-sync 2026-05-18, resolves CR-1.)

```ts
export const app = new Elysia()
  .use(cors({ credentials: true }))
  .use(betterAuthPlugin)
  .use(openapiPlugin)
  .use(IS_API_MODE ? socketPlugin : (app) => app)
  .use(appContext)
  .get('/health', () => ({ status: 'healthy', timestamp: new Date().toISOString(), version: '2.0.0' }))
  .group('/api', (app) => app.use(authModule).use(userModule).use(conversation).use(message))
  // illustrative; canonical source omits authModule from this mirror:
  .group('/api/v1', (app) => app.use(userModule).use(conversation).use(message))
```

`appContext` resolution order:

```text
Bearer token -> session.token -> userId
Better Auth cookie -> auth.api.getSession -> userId
users.app_id -> apps.id
organization/member fallback -> ensureOrganizationAppLink -> users.app_id
x-app-id / x-app-secret / x-api-key fallback
```

Return:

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

## 13. Database Parity
Use `database/schema.sql` as the importable snapshot and `backend/reference/files/033__prisma_schema.prisma.md` as the exact Prisma source reference. Current snapshot: 113 Prisma models, 113 SQL tables, 23 migration folders.

Required auth/tenant tables:

```text
users
session
account
verification
organization
member
invitation
apps
baileys_sessions
```

Important fields:

```text
users.app_id
users.organization_slug
users.organization_name
session.token
session.userId
session.activeOrganizationId
organization.appId
apps.id
apps.app_id
```

Required extension:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Current Baileys/WhatsApp parity requires:

```text
baileys_sessions
BAILEYS_PROVIDER_WEBHOOK_URL
BAILEYS_PROVIDER_WEBHOOK_PATH
BAILEYS_SERVICE_URL
BAILEYS_SERVICE_INTERNAL_TOKEN
/api/v1/whatsapp-channels/baileys*
/api/v1/webhooks/whatsapp/baileys
```

## 14. API And Realtime Contracts
Use:

```text
backend/API-CONTRACTS.md
backend/SOCKET-EVENTS.md
backend/PIPELINE.md
backend/STATE-MACHINES.md
shared/TYPES.md
frontend/PAGE-API-MAP.md
```

Do not skip `/api/v1` route mirrors where documented.

## 15. Acceptance Checklist
Implementation is not done until:

- Source tree parity files exist.
- Better Auth register creates user and session cookie.
- Better Auth login succeeds with same account.
- Login/register persist `scalechat_token` and `scalechat_user`.
- Org onboarding creates organization, member, app link, default team/division.
- Dashboard refresh works with localStorage token.
- Clearing localStorage but keeping Better Auth cookie resolves `/api/auth/context`.
- API calls include Authorization, org slug, and app id.
- Root/backend/frontend generated files have been recreated from exact references and matching manifests.
- Settings page matches `apps/frontend/src/routes/_app/settings.tsx` reference, including internal settings navigation.
- Sidebar exactly matches the navigation scope menu.
- Tailwind v4 styles render `ocm-*` UI.
- Backend API routes match `backend/API-CONTRACTS.md`.
- DB matches `database/schema.sql`.
- Socket/pipeline/state behavior matches docs.
- `node scripts/check-parity.mjs` passes against the current `opencrm-app` snapshot.

## 16. Detail References
Use these only as needed:

```text
reference/root/AUTH-PARITY.md
reference/root/SOURCE-TREE-PARITY.md
reference/root/STUDENT-PROTOCOL.md
reference/root/REBUILD-FROM-SCRATCH.md
reference/root/SOURCE-REFERENCE.md
reference/root/TOOLS.md
reference/root/PRD.md
reference/root/TECHSTACK.md
reference/root/MEMORY.md
reference/root/SETUP.md
reference/root/INTEGRATIONS.md
```

Folder docs remain active:

```text
backend/
database/
frontend/
shared/
```

## 17. Final Rule
Do not ask the student for more prompts. If the student says `lanjut`, continue the next gate using this file and folder references. If unsure, choose the conservative path that matches `opencrm-app` parity and record the assumption.
