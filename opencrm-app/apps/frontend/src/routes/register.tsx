import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { syncOrganizationContextFromSession } from '@/lib/organization'

export const Route = createFileRoute('/register')({ component: RegisterPage })
const AUTH_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/auth` : 'http://localhost:3010/auth'

function RegisterPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) return setError('Passwords do not match')
    if (password.length < 8) return setError('Password must be at least 8 characters')
    setLoading(true)
    try {
      const signupResponse = await fetch(`${AUTH_BASE}/sign-up/email`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email, password, name }) })
      if (!signupResponse.ok) {
        const errorData = await signupResponse.json()
        throw new Error(errorData.error || 'Registration failed')
      }
      const signupData = await signupResponse.json()
      if (signupData?.token) localStorage.setItem('scalechat_token', signupData.token)
      localStorage.setItem('scalechat_user', JSON.stringify({ id: signupData.user?.id, name, email }))
      try {
        const context = await syncOrganizationContextFromSession()
        navigate({ to: context.onboardingRequired || !context.organization ? '/onboarding' : '/dashboard', replace: true })
      } catch {
        navigate({ to: '/onboarding', replace: true })
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return <div className="flex min-h-svh items-center justify-center px-4"><div className="w-full max-w-md space-y-6"><div className="text-center"><h1 className="text-2xl font-bold">OpenCRM</h1><p className="text-sm text-muted-foreground">Create your account to get started.</p></div><form onSubmit={handleSubmit} className="rounded-xl border bg-card p-6 shadow-sm"><FieldGroup>{error ? <Field><Alert><AlertDescription>{error}</AlertDescription></Alert></Field> : null}<Field><FieldLabel htmlFor="name">Full Name</FieldLabel><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></Field><Field><FieldLabel htmlFor="email">Email</FieldLabel><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field><Field><FieldLabel htmlFor="password">Password</FieldLabel><div className="relative"><Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required className="pr-10" /><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div><FieldDescription>Must be at least 8 characters long.</FieldDescription></Field><Field><FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel><div className="relative"><Input id="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="pr-10" /><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></Field><Field><Button type="submit" disabled={loading} className="w-full">{loading ? 'Please wait...' : 'Create Account'}</Button></Field></FieldGroup></form><p className="text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-medium text-primary">Login here</Link></p></div></div>
}
