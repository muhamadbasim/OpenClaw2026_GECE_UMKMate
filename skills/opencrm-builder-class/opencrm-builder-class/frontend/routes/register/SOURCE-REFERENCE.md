# Source Reference — Register Route

Scope: `apps/frontend/src/routes/register.tsx`

Follow `OPENCLAW.md section 9`.

## Canonical Source Shape
```tsx
const AUTH_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/auth`
  : 'http://localhost:3010/auth'

async function handleSubmit(event: React.FormEvent) {
  event.preventDefault()
  if (password !== confirmPassword) return setError('Passwords do not match')
  if (password.length < 8) return setError('Password must be at least 8 characters')

  const response = await fetch(`${AUTH_BASE}/sign-up/email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password, name }),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || 'Registration failed')
  }

  const signupData = await response.json()
  if (signupData?.token) localStorage.setItem('scalechat_token', signupData.token)
  localStorage.setItem('scalechat_user', JSON.stringify({ id: signupData.user?.id, name, email }))

  const context = await syncOrganizationContextFromSession()
  navigate({ to: context.onboardingRequired || !context.organization ? '/onboarding' : '/dashboard', replace: true })
}
```

## UI Shape
Register page uses the same centered auth wrapper as login, plus password visibility toggles:

```tsx
<Button type="button" variant="ghost" size="icon-sm" className="absolute right-1.5 top-1/2 -translate-y-1/2">
  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
</Button>
```

## Do Not Improvise
- Do not create a user through a custom `/api` route.
- Do not skip Better Auth auto sign-in.
- Do not skip localStorage user/token persistence.
- Do not skip org context sync.

## Design Token
Use the same auth card classes as login.

## Design System
Use shadcn `Field`, `Input`, `Button`, `Alert`, and lucide `Eye/EyeOff`.
