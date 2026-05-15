# Source Tree Parity Gate

Tujuan gate ini: OpenClaw tidak boleh lint/build/dev/test sebelum struktur source dibuat. Ini menjawab masalah siswa yang terlalu cepat menjalankan app saat file belum lengkap.

## Rule
Sebelum menjalankan lint/build/dev/test/smoke, `$OPENCRM_APP` wajib punya struktur source yang sama secara tujuan dengan `opencrm-app`.

Yang dihitung sebagai source parity:

- folder monorepo root
- `apps/backend`
- `apps/frontend`
- config/package/env example
- database/prisma source
- backend modules/plugins/workers/routes/types
- frontend routes/components/hooks/lib/types
- Tailwind/shadcn config

Yang tidak perlu dibuat manual:

- `.git/`
- `node_modules/`
- `.tanstack/`
- `.output/`
- `dist/`
- file `.env` berisi secret asli
- log runtime
- `*.tsbuildinfo`
- generated Prisma client di `src/generated/prisma/` sebelum gate `db:generate`

## Required Root Shell
Minimal file root yang harus ada sebelum implementasi detail:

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

## Required Frontend Screenshot Scope Files
File ini wajib dibuat dulu karena menjadi area evaluasi screenshot:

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

## Hidden Route Files
Route berikut boleh tetap dibuat untuk kompatibilitas internal, tetapi tidak boleh muncul di sidebar:

```text
apps/frontend/src/routes/_app/analytics.tsx
apps/frontend/src/routes/_app/metrics.tsx
apps/frontend/src/routes/_app/pipeline.tsx
apps/frontend/src/routes/_app/help.tsx
apps/frontend/src/routes/_app/integration.tsx
apps/frontend/src/routes/_app/team.tsx
apps/frontend/src/routes/_app/templates.tsx
apps/frontend/src/routes/_app/product-stock.tsx
apps/frontend/src/routes/_app/outbound.tsx
apps/frontend/src/routes/_app/apps/index.tsx
apps/frontend/src/routes/_app/apps/$appSlug.tsx
apps/frontend/src/routes/_app/apps/meta-ads-tracker.tsx
apps/frontend/src/routes/_app/developers/index.tsx
apps/frontend/src/routes/_app/developers/api-documentation.tsx
apps/frontend/src/routes/_app/developers/api-tools.tsx
apps/frontend/src/routes/_app/developers/webhooks.tsx
apps/frontend/src/routes/_app/developers/messages-sent-by-api.tsx
apps/frontend/src/routes/_app/developers/-model.ts
```

Jika dibuat, hidden route boleh berupa redirect/placeholder UI yang memakai design system OpenCRM. Jangan tambahkan item navigasi untuk route ini.

## Required Backend Shell
Backend source shell minimal:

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

Module folder yang wajib ada mengikuti `backend/blueprint.md` dan `backend/modules/*/blueprint.md`. Kalau backend/db sudah lebih lengkap, biarkan.

## Tailwind Activation Check
Tailwind dianggap aktif hanya jika semua ini ada:

```text
apps/frontend/package.json                contains tailwindcss and @tailwindcss/vite
apps/frontend/vite.config.ts              imports tailwindcss from @tailwindcss/vite and calls tailwindcss()
apps/frontend/src/styles.css              starts with @import "tailwindcss";
apps/frontend/src/styles.css              imports shadcn/tailwind.css and @fontsource-variable/geist
apps/frontend/components.json             points tailwind.css to src/styles.css and iconLibrary to lucide
apps/frontend/src/routes/__root.tsx       imports ../styles.css
apps/frontend/src/routes/_app.tsx         imports @/components/opencrm/opencrm.css
```

## Safe Structure Check
OpenClaw boleh menjalankan check baca-only seperti ini kapan pun:

```bash
test -f "$OPENCRM_APP/apps/frontend/src/lib/opencrm-navigation.ts"
test -f "$OPENCRM_APP/apps/frontend/src/components/Sidebar.tsx"
test -f "$OPENCRM_APP/apps/frontend/src/styles.css"
test -f "$OPENCRM_APP/apps/frontend/vite.config.ts"
test -f "$OPENCRM_APP/apps/frontend/src/routes/login.tsx"
test -f "$OPENCRM_APP/apps/frontend/src/routes/register.tsx"
test -f "$OPENCRM_APP/apps/frontend/src/lib/organization.ts"
test -f "$OPENCRM_APP/apps/backend/src/auth.ts"
test -f "$OPENCRM_APP/apps/backend/src/modules/auth/index.ts"
test -f "$OPENCRM_APP/apps/backend/src/index.ts"
test -f "$OPENCRM_APP/apps/backend/prisma/schema.prisma"
```

Check ini bukan lint/build/test/dev.

## Design Token
- Source tree harus menyediakan token dari `frontend/UI-REFERENCE.md`.
- `styles.css` wajib memuat CSS variables OKLCH dan `@theme inline`.
- `opencrm.css` wajib memuat `--ocm-*` token turunan untuk halaman app.

## Design System
- Frontend menggunakan Tailwind v4 + shadcn/Radix + lucide-react.
- Semua halaman screenshot scope memakai shell `ocm-shell`, `ocm-page`, `ocm-card`, `ocm-btn`, `ocm-tag`, grid `ocm-grid-*`, dan komponen shared OpenCRM.
- Sidebar memakai kontrak `frontend/NAVIGATION-SCOPE.md`.

## Auth Parity Check
- `apps/backend/src/auth.ts` mounts Better Auth at `/auth`.
- `apps/backend/src/modules/auth/index.ts` implements `/api/auth/context`, `/api/auth/onboarding`, `/api/auth/me`, `/api/auth/logout`.
- `apps/frontend/src/routes/login.tsx` calls `/auth/sign-in/email` with `credentials: 'include'`.
- `apps/frontend/src/routes/register.tsx` calls `/auth/sign-up/email` with `credentials: 'include'`.
- `apps/frontend/src/lib/organization.ts` persists org/app context to both localStorage and cookies.
- Follow `AUTH-PARITY.md` before running any auth smoke test.
