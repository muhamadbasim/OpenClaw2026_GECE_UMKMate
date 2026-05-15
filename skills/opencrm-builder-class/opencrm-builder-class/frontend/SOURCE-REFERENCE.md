# Source Reference — Frontend Folder

Scope: `apps/frontend/`

This is the frontend canonical source shape. Exact split source references are available in `frontend/reference/` and currently cover 208 frontend text source/config files from the 2026-05-13 `opencrm-app` snapshot.

Before implementing frontend files, OpenClaw must read:

```text
frontend/reference/INDEX.md
frontend/reference/FRONTEND-SOURCE-MANIFEST.json
```

Then open the matching `frontend/reference/files/*.md` file for each target output file and preserve its imports, class names, API calls, route behavior, and localStorage/cookie keys.

## Package And Vite
`apps/frontend/package.json` must include:

```text
@tanstack/react-start
@tanstack/react-router
@tanstack/router-plugin
@tailwindcss/vite
tailwindcss
shadcn
lucide-react
@elysiajs/eden
socket.io-client
next-themes
sonner
recharts
@xyflow/react
@dnd-kit/core
```

`vite.config.ts` source shape:

```ts
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import viteTsConfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [devtools(), nitro({ preset: 'node' }), viteTsConfigPaths(), tailwindcss(), tanstackStart(), viteReact()],
  server: { host: true, proxy: { '/api': { target: apiProxyTarget }, '/auth': { target: apiProxyTarget } } },
})
```

## Global CSS Activation
`src/styles.css` starts with:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/geist";
```

Then define OKLCH tokens, `@theme inline`, and base layer.

## Shell Rules
- Root route imports `../styles.css`.
- Authenticated app route imports `@/components/opencrm/opencrm.css`.
- Pages use `ocm-page`.
- Shared cards use `ocm-card`.
- Buttons/tags/tables/grids use `ocm-btn`, `ocm-tag`, `ocm-table`, `ocm-grid-*`.

## Auth
Login/register must follow `OPENCLAW.md section 9`.
Onboarding must follow `frontend/routes/onboarding/SOURCE-REFERENCE.md`: `GET /api/auth/context`, then `POST /api/auth/onboarding`, both with `credentials: 'include'`.

## Navigation
Sidebar and BottomNav must follow `frontend/NAVIGATION-SCOPE.md`.

Exact references for screenshot/menu parity:

```text
apps/frontend/src/components/Sidebar.tsx -> frontend/reference/files/061__src_components_Sidebar.tsx.md
apps/frontend/src/lib/opencrm-navigation.ts -> frontend/reference/files/139__src_lib_opencrm-navigation.ts.md
apps/frontend/src/routes/_app/settings.tsx -> frontend/reference/files/191__src_routes_app_settings.tsx.md
apps/frontend/src/routes/_app/ai-agents.tsx -> frontend/reference/files/150__src_routes_app_ai-agents.tsx.md
apps/frontend/src/components/whatsapp/WhatsAppConnectModal.tsx -> frontend/reference/files/124__src_components_whatsapp_WhatsAppConnectModal.tsx.md
```

## Design Token
Use tokens from `frontend/UI-REFERENCE.md`. Do not invent a new color system.

## Design System
Use shadcn/Radix primitives, lucide-react icons, OpenCRM shared components, and `ocm-*` classes.
