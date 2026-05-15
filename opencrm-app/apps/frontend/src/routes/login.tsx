import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { syncOrganizationContextFromSession } from '@/lib/organization'

export const Route = createFileRoute('/login')({ component: LoginPage })
const AUTH_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/auth` : 'http://localhost:3010/auth'

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${AUTH_BASE}/sign-in/email`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email, password }) })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Login failed')
      }
      const data = await response.json()
      if (data?.token) localStorage.setItem('scalechat_token', data.token)
      localStorage.setItem('scalechat_user', JSON.stringify(data.user))
      try {
        const context = await syncOrganizationContextFromSession()
        navigate({ to: context.onboardingRequired || !context.organization ? '/onboarding' : '/dashboard', replace: true })
      } catch {
        navigate({ to: '/dashboard', replace: true })
      }
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return <div className="flex min-h-svh items-center justify-center px-4"><div className="w-full max-w-md space-y-6"><div className="text-center"><h1 className="text-2xl font-bold">OpenCRM</h1><p className="text-sm text-muted-foreground">WhatsApp Messaging Platform</p></div><form onSubmit={handleLogin} className="rounded-xl border bg-card p-6 shadow-sm"><FieldGroup><div className="text-center"><h2 className="text-xl font-semibold">Welcome Back</h2><p className="text-sm text-muted-foreground">Enter your email and password to continue</p></div><Field><FieldLabel htmlFor="email">Email</FieldLabel><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field><Field><FieldLabel htmlFor="password">Password</FieldLabel><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>{error ? <Field><Alert><AlertDescription>{error}</AlertDescription></Alert></Field> : null}<Field><Button type="submit" disabled={loading} className="w-full">{loading ? 'Logging in...' : 'Login'}</Button></Field><Field><FieldDescription className="text-center">Login issues? Try hard refresh or clear browser storage.</FieldDescription></Field></FieldGroup></form><p className="text-center text-sm text-muted-foreground">Don't have an account? <Link to="/register" className="font-medium text-primary">Sign up</Link></p></div></div>
}
