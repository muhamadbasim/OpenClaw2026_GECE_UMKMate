# Blueprint — Frontend (TanStack Start)

## Objective
SPA frontend untuk OpenCRM (Scalebiz) — omnichannel CRM platform. Built with TanStack Start (Vite + React 18), Tailwind CSS v4, shadcn/ui, dan Eden Treaty untuk type-safe API calls.

## Exact Source Reference
Untuk akurasi 100%, frontend punya source reference split per file:

```text
frontend/reference/INDEX.md
frontend/reference/FRONTEND-SOURCE-MANIFEST.json
frontend/reference/files/*.md
```

Saat OpenClaw membuat `apps/frontend`, gunakan reference file yang cocok dengan output path. Preserve className, imports, helper, API endpoint, localStorage/cookie key, dan layout. Jangan menjadikan reference markdown sebagai runtime file.

## Screenshot Evaluation Scope
Untuk evaluasi kelas ini, frontend sidebar hanya boleh menampilkan menu pada `frontend/NAVIGATION-SCOPE.md`.

Visible menu:

- Dashboard
- Inbox
- Handover
- Orders
- Pelanggan
- Products
- Broadcast
- Workflow
- AI Agents
- AI Playground
- Knowledge Base
- Settings

Takedown dari sidebar: Metrics, Analytics, Developers, Apps, Integration, Help, Pipeline.

Route/API untuk fitur hidden boleh tetap ada bila sudah ada di backend/db, tapi jangan dimunculkan di sidebar atau BottomNav.

## Responsibilities
- Responsive web UI untuk agents, supervisors, dan admins
- Real-time chat inbox via Socket.IO
- Type-safe API calls ke backend via Eden Treaty
- Visual flow builder (React Flow)
- CRM Kanban pipeline
- Knowledge base management
- AI configuration + playground
- Multi-organization context switching
- Role-based access control
- Dark/light theme

## File map

### `src/routes/__root.tsx` — Root layout
ThemeProvider (next-themes) + Sonner toaster + global styles.

### `src/routes/_app.tsx` — Authenticated layout (★ critical)
Auth guard + organization context + role-based routing:
1. Check `scalechat_user` localStorage for agent display
2. Check `scalechat_token` localStorage → fallback to Better Auth session cookie
3. `syncOrganizationContextFromSession()` → persist org context to cookies + localStorage
4. `isPathAllowedForRole(pathname, role)` → route access control
5. AppContext provider: `{ appId, agent, toggleSidebar }`

Login/register must follow `OPENCLAW.md section 9`: root Better Auth endpoints `/auth/sign-in/email` and `/auth/sign-up/email`, `credentials: 'include'`, `scalechat_token`, `scalechat_user`, and org context sync.

Layout: Sidebar (desktop) + TopBar + Outlet + BottomNav (mobile)

### `src/routes/_app/` — Protected pages
| Page | File | Size | Purpose |
|------|------|------|---------|
| Dashboard | `dashboard.tsx` | 16KB | KPI overview with charts |
| Chat | `chat.tsx` | 64KB | ★ Live agent inbox |
| Customers | `customers/index.tsx`, `customers/$customerId.tsx` | - | Pelanggan list + detail |
| AI Config | `ai.tsx` | 41KB | Provider management + playground |
| AI Agents | `ai-agents.tsx`, `ai-agents/$agentId.tsx` | - | AI agent list + persona editor |
| Team | `team.tsx` | 74KB | Team + divisions + members |
| Products | `products.tsx` | 58KB | Product catalog + variants |
| Broadcast | `broadcast.tsx` | 55KB | Campaign creation + audience |
| Settings | `settings.tsx` | 40KB | Multi-tab settings hub |
| Knowledge | `knowledge.tsx` | 36KB | Knowledge base (sources, FAQs) |
| Orders | `orders.tsx` | 27KB | Order management |
| Handover | `handover.tsx` | 19KB | Agent handover queue |
| Flows | `flows.tsx` | 10KB | Flow list |

Hidden compatibility pages may exist but are not sidebar pages: `analytics.tsx`, `metrics.tsx`, `pipeline.tsx`, `help.tsx`, `integration.tsx`, `team.tsx`, `templates.tsx`, `product-stock.tsx`, `outbound.tsx`.

### Priority frontend flows
- Auth path: `login -> register -> onboarding -> dashboard`
- Inbox/chat: provider filter `all|official|baileys`, advanced filters, paginated messages, template sending, new chat/contact creation
- Operations: handover queue/log/realtime, orders, customers list/detail/contact history
- AI Agents: list page, create/delete/copy/open editor, nested detail route
- Knowledge: Text/Website/File workspaces, Tiptap text editing, source create/update/delete, retrieval test
- Settings: AI Models, Customer Level, Pakasir, Labels, WhatsApp provider management, Teams redirect behavior

### `src/lib/opencrm-navigation.ts` — Navigation source of truth
Must follow `frontend/NAVIGATION-SCOPE.md`. `OPENCRM_NAV_ITEMS` contains only the 12 visible screenshot items, including `AI Agents` at `/ai-agents` after Workflow. `OPENCRM_ALLOWED_PATHS` may include `/channels/whatsapp`, but hidden paths do not become menu entries.

### `src/lib/api.ts` — API client (2553 lines, ~80+ endpoints)
Two patterns:
1. **Eden Treaty** (type-safe): `treatyApi.api.conversations.get(...).then(unwrapTreatyResponse)`
2. **Raw fetch** (fallback): `apiRequest('/path', { method, body })`

Auth headers: `Authorization: Bearer <token>`, `X-Org-Slug`, `X-App-Id`

### `src/lib/server.ts` — Eden Treaty setup
```ts
import { treaty } from '@elysiajs/eden'
import type { App } from 'backend'
export const api = treaty<App>(API_BASE)
```

### `src/lib/socket.ts` — Socket.IO client (144 lines)
WebSocket-only transport. Events: `conversation:created`, `conversation:updated`, `message:created`, `ai:suggestion`, `agent:presence`.

### `src/lib/organization.ts` — Org context (521 lines)
Cookie-based context: `scalechat_org_slug`, `scalechat_app_id`, `scalechat_org_id`.
`syncOrganizationContextFromSession()` + org CRUD API.

### `src/lib/role-access.ts` — Role guard (76 lines)
| Role | Allowed paths |
|------|--------------|
| `agent` | `/dashboard`, `/chat`, `/channels/whatsapp` |
| `supervisor` | `/dashboard`, `/chat`, `/team`, `/channels/whatsapp`, `/orders`, `/products`, `/product-stock`, `/ai-agents`, `/settings` |
| `admin`/`owner` | Unrestricted within visible and compatibility routes; hidden routes stay non-navigation |

### `src/components/ui/` — shadcn/ui (~50 components)
Base primitives: accordion, alert, avatar, badge, button, card, calendar, chart, checkbox, dialog, drawer, dropdown-menu, input, label, popover, progress, select, sheet, sidebar, skeleton, switch, table, tabs, textarea, toggle, tooltip, etc.

### `src/components/settings/` — Settings managers (10 files)
`AIConfigurationManager`, `AIAgentPersonaManager`, `KnowledgeManager`, `WhatsAppSettingsManager`, `AutoAssignManager`, `SLAManager`, `ContactSettingsManager`, `LabelsManager`, `CustomerLevelAgentMappingManager`, `PakasirSettingsManager`

### `src/components/flows/` — Flow builder (3 files)
`AINodeTypes.tsx`, `AINodes.tsx`, `AIConfigForm.tsx` — Custom node definitions and rendering for React Flow.

### `src/hooks/` — Custom hooks
`use-mobile.ts`, `useTimezone.ts`

### `src/types/` — Type definitions
`pg.d.ts`

## Tech stack
| Category | Library |
|----------|---------|
| Framework | TanStack Start (Vite + React 18) |
| Router | TanStack Router (file-based) |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui + Radix UI (~50 components) |
| Icons | Lucide React |
| Charts | Recharts |
| Rich Text | TipTap v3 |
| Flow Builder | @xyflow/react (React Flow v12) + dagre |
| DnD | @dnd-kit/core + sortable |
| Date | date-fns v4 + react-day-picker |
| Validation | Zod v4 |
| Toast | Sonner |
| API Client | Eden Treaty (@elysiajs/eden) |
| Socket | socket.io-client |
| Theme | next-themes (dark/light) |
| Drawer | Vaul |
| Command | cmdk |

## Implementation status

### Selesai
- [x] TanStack Start (Vite + React 18)
- [x] TanStack Router (file-based, ~40+ routes)
- [x] Tailwind CSS v4 + shadcn/ui (~50 base components)
- [x] Eden Treaty (type-safe API client)
- [x] Socket.IO client (real-time events)
- [x] Dark/light theme (next-themes)
- [x] Responsive layout (Sidebar + TopBar + BottomNav)
- [x] Screenshot sidebar scope: 12 visible items only, including AI Agents
- [x] Role-based route access control
- [x] Organization context (cookies + localStorage)
- [x] Auth flow (login, register, onboarding)
- [x] Better Auth login/register parity from `OPENCLAW.md section 9`
- [x] Token refresh on 401
- [x] All 40+ protected pages — operational
- [x] 10 settings managers
- [x] 3 flow builder components
- [x] 15+ modal components
- [x] 30+ standalone components

### Belum / pending
- [ ] PWA / offline support
- [ ] Multi-language UI (i18n)
- [ ] Advanced code splitting
- [ ] Comprehensive E2E tests
- [ ] Performance optimization (virtualized lists for chat)

## Design Token
- Canonical tokens live in `frontend/UI-REFERENCE.md`.
- `styles.css` must import `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`, and `@fontsource-variable/geist`.
- Use OKLCH CSS variables, `@theme inline`, `--radius`, sidebar tokens, and OpenCRM `--ocm-*` tokens from `opencrm.css`.

## Design System
- Use Tailwind CSS v4, shadcn/Radix primitives, lucide-react icons, and OpenCRM shared components.
- All screenshot-scope pages use `ocm-page`, `ocm-card`, `ocm-btn`, `ocm-tag`, `ocm-grid-*`, `OpenCrmSectionHeader`, `OpenCrmStatCard`, and `OpenCrmEmptyState` where appropriate.
- Sidebar and BottomNav must consume `OPENCRM_NAV_ITEMS`; no duplicated menu arrays.
