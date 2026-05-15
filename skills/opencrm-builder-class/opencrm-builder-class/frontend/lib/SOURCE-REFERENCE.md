# Source Reference — Frontend Lib Folder

Scope: `apps/frontend/src/lib/`

## Navigation Source
`opencrm-navigation.ts` is the only source for visible nav.

Canonical visible items:

```ts
export const OPENCRM_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', group: 'operasional', icon: LayoutDashboard },
  { id: 'inbox', label: 'Inbox', path: '/chat', group: 'operasional', icon: MessagesSquare },
  { id: 'handover', label: 'Handover', path: '/handover', group: 'operasional', icon: Shuffle },
  { id: 'orders', label: 'Orders', path: '/orders', group: 'operasional', icon: ShoppingCart },
  { id: 'customers', label: 'Pelanggan', path: '/customers', group: 'data', icon: Users },
  { id: 'products', label: 'Products', path: '/products', group: 'data', icon: Package },
  { id: 'broadcast', label: 'Broadcast', path: '/broadcast', group: 'outreach', icon: Megaphone },
  { id: 'workflow', label: 'Workflow', path: '/flows', group: 'otomasi', icon: Network },
  { id: 'ai-agents', label: 'AI Agents', path: '/ai-agents', group: 'otomasi', icon: Bot },
  { id: 'ai-playground', label: 'AI Playground', path: '/ai', group: 'otomasi', icon: WandSparkles },
  { id: 'knowledge', label: 'Knowledge Base', path: '/knowledge', group: 'otomasi', icon: BookOpen },
  { id: 'settings', label: 'Settings', path: '/settings', group: 'otomasi', icon: Settings },
]
```

## Organization Storage
`organization.ts` must persist org/app context in both localStorage and cookies:

```ts
localStorage.setItem('scalechat_org_id', org.id)
localStorage.setItem('scalechat_org_slug', org.slug)
localStorage.setItem('scalechat_org_name', org.name)
localStorage.setItem('scalechat_app_slug', org.slug)
localStorage.setItem('scalechat_app_id', resolvedAppId)

document.cookie = `scalechat_org_slug=${encodeURIComponent(org.slug)}; Path=/; Max-Age=2592000; SameSite=Lax`
```

`syncOrganizationContextFromSession()` calls:

```text
GET /api/auth/context
credentials: include
```

`completeOrganizationOnboarding()` calls:

```text
POST /api/auth/onboarding
credentials: include
Content-Type: application/json
body: { companyName: string, slug: string }
```

On success it must validate `organization.id`, `organization.name`, and `organization.slug`, then call `persistOrganizationContext(normalized)`.

## API Headers
`api.ts` and `server.ts` must build headers from localStorage/cookies:

```ts
{
  'Content-Type': 'application/json',
  ...(token && { Authorization: `Bearer ${token}` }),
  ...(orgSlug && { 'X-Org-Slug': orgSlug }),
  ...(appId && { 'X-App-Id': appId }),
  ...(appSecret ? { 'X-App-Secret': appSecret } : {}),
}
```

Eden Treaty client:

```ts
export const api = treaty<App>(API_URL, { headers: () => getClientHeaders() })
```

## Do Not Improvise
- Do not store org only in localStorage; cookies are required.
- Do not rely only on Better Auth cookies for API modules; keep Authorization header.
- Do not add hidden routes to `OPENCRM_NAV_ITEMS`.
- Do keep `/ai-agents` visible and active for both `/ai-agents` and `/ai-agents/:agentId`.

## Design Token
Lib files should not define visual tokens; use constants from CSS/design docs.

## Design System
Lib files support consistent rendering by returning normalized arrays, payloads, and route metadata.
