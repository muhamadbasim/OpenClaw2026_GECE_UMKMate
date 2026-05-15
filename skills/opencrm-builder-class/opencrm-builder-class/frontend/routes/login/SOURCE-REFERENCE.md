# Source Reference — Login Route

Scope: `apps/frontend/src/routes/login.tsx`

Follow `OPENCLAW.md section 9`.

## Canonical Source Shape
```tsx
const AUTH_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/auth`
  : 'http://localhost:3010/auth'

async function handleLogin(event: React.FormEvent) {
  event.preventDefault()
  const response = await fetch(`${AUTH_BASE}/sign-in/email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || 'Login failed')
  }

  const data = await response.json()
  if (data?.token) localStorage.setItem('scalechat_token', data.token)
  localStorage.setItem('scalechat_user', JSON.stringify(data.user))

  const context = await syncOrganizationContextFromSession()
  navigate({ to: context.onboardingRequired || !context.organization ? '/onboarding' : '/dashboard', replace: true })
}
```

## UI Shape
Login page wrapper:

```tsx
<div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/5">
  <div className="mx-auto w-full max-w-md space-y-8 px-4 py-12 sm:px-6 lg:px-8">
    <div className="text-card-foreground rounded-xl bg-card/50 p-8 shadow-xl backdrop-blur-sm transition-all hover:shadow-2xl">
      <form className="flex flex-col gap-6">...</form>
    </div>
  </div>
</div>
```

## Do Not Improvise
- Do not call `/api/auth/login` from login page.
- Do not omit `credentials: 'include'`.
- Do not skip `scalechat_user`.
- Do not redirect before org context sync unless sync fails.

## Design Token
Use `bg-card/50`, `bg-background`, `text-muted-foreground`, `text-primary`.

## Design System
Use shadcn `Field`, `Input`, `Button`, `Alert`.
