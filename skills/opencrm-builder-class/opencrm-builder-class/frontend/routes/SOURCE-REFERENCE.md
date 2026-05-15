# Source Reference — Frontend Routes Folder

Scope: `apps/frontend/src/routes/`

## Route Tree Shape
TanStack file-based routes:

```text
routes/__root.tsx
routes/index.tsx
routes/login.tsx
routes/register.tsx
routes/onboarding.tsx
routes/privacy.tsx
routes/terms.tsx
routes/invoice/$token.tsx
routes/payment/success.tsx
routes/_app.tsx
routes/_app/*
```

## Root Route Pattern
`__root.tsx` source shape:

```tsx
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({ meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }] }),
  component: () => <Outlet />,
  shellComponent: RootDocument,
})

function RootDocument({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><HeadContent /></head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="opencrm-theme">
          {children}
          <Toaster closeButton position="top-right" richColors />
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
```

## Public Routes
Public routes do not render the app sidebar:

```text
/
/login
/register
/onboarding
/invoice/:token
/payment/success
/privacy
/terms
```

Onboarding has a dedicated source reference. Before implementing `/onboarding`, read:

```text
frontend/routes/onboarding/SOURCE-REFERENCE.md
frontend/routes/onboarding/blueprint.md
```

Important onboarding API distinction:

```text
login/register: root Better Auth /auth/sign-in/email and /auth/sign-up/email
onboarding/context: app API /api/auth/context and /api/auth/onboarding
```

## Protected Routes
All app routes live under `_app.tsx`. Read `frontend/routes/_app/SOURCE-REFERENCE.md`.

## Design Token
Public auth/legal routes still use global tokens from `src/styles.css`.

## Design System
Auth pages use shadcn Field/Input/Button/Alert; protected pages use OpenCRM `ocm-*`.
