# Source Reference — Frontend Components Folder

Scope: `apps/frontend/src/components/`

## Core App Components
These files are critical for screenshot parity:

```text
Sidebar.tsx
TopBar.tsx
BottomNav.tsx
CommandPalette.tsx
ThemeToggle.tsx
components/opencrm/shared.tsx
components/opencrm/opencrm.css
components/ui/*
```

## Sidebar Shape
Sidebar must render from `OPENCRM_NAV_ITEMS`, not a duplicate array.

```tsx
const menuGroups = Object.keys(OPENCRM_GROUP_LABELS).map((group) => ({
  group,
  label: OPENCRM_GROUP_LABELS[group],
  items: OPENCRM_NAV_ITEMS.filter((item) => item.group === group),
}))

<aside className="flex h-full w-72 flex-col border-r border-border bg-card text-card-foreground">
  <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
    {menuGroups.map(...)}
  </nav>
</aside>
```

Active item class:

```text
bg-primary/15 text-primary
```

Inactive item class:

```text
text-muted-foreground hover:bg-muted hover:text-foreground
```

## TopBar Shape
TopBar reads user from AppContext, fallback `scalechat_user`.

```ts
const raw = localStorage.getItem('scalechat_user')
const parsed = JSON.parse(raw)
const user = parsed.user && typeof parsed.user === 'object' ? parsed.user : parsed
```

TopBar active label comes from `OPENCRM_NAV_ITEMS`.

## BottomNav Shape
Mobile shortcut paths only:

```ts
const preferred = ['/dashboard', '/chat', '/customers', '/flows']
```

Add a `Menu` button to open mobile sidebar.

## AI Agents Navigation
`AI Agents` is a visible sidebar item at `/ai-agents` using the `Bot` lucide icon. Sidebar active state must match both `/ai-agents` and nested `/ai-agents/:agentId`.

## Do Not Improvise
- Do not add Metrics, Analytics, Developers, Apps, Integration, Help, or Pipeline to navigation components.
- Do not hand-draw icons; use lucide-react.
- Do not create a second navigation source.

## Design Token
Use Tailwind token classes from `frontend/NAVIGATION-SCOPE.md`.

## Design System
Use shadcn UI primitives and OpenCRM shared components.
