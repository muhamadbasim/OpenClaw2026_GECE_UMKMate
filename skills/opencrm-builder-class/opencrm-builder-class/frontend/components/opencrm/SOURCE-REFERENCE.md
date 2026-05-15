# Source Reference — OpenCRM Shared Components

Scope:

```text
apps/frontend/src/components/opencrm/shared.tsx
apps/frontend/src/components/opencrm/opencrm.css
```

## `opencrm.css` Token Shape
`ocm-shell` defines derived tokens:

```css
.ocm-shell {
  --ocm-bg: var(--background);
  --ocm-surface: color-mix(in oklab, var(--card) 92%, var(--background) 8%);
  --ocm-surface-soft: color-mix(in oklab, var(--muted) 72%, var(--background) 28%);
  --ocm-line: color-mix(in oklab, var(--border) 88%, transparent);
  --ocm-text: var(--foreground);
  --ocm-text-muted: var(--muted-foreground);
  --ocm-accent: var(--primary);
}
```

Required classes:

```text
ocm-page
ocm-card
ocm-card-header
ocm-card-title
ocm-card-body
ocm-btn
ocm-btn-primary
ocm-tag
ocm-grid-2
ocm-grid-3
ocm-grid-4
ocm-table
ocm-input
ocm-textarea
ocm-select
ocm-progress-track
ocm-progress-bar
```

## `shared.tsx` Components
Required exports:

```text
OpenCrmAvatar
OpenCrmSectionHeader
OpenCrmStatCard
OpenCrmEmptyState
toArray
unwrapPayload
```

Avatar source shape:

```tsx
export function OpenCrmAvatar({ name, size = 30, online = false }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?'
  return <div className="relative inline-grid place-items-center rounded-full text-white">{initials}</div>
}
```

Section header source shape:

```tsx
export function OpenCrmSectionHeader({ title, subtitle, actions }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="ocm-section-title">{title}</h1>{subtitle ? <p className="ocm-section-subtitle mt-1">{subtitle}</p> : null}</div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
```

## Design Token
All `ocm-*` classes derive from global CSS variables.

## Design System
Protected pages should compose these shared components before creating custom UI.
