import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { completeOrganizationOnboarding, syncOrganizationContextFromSession } from '@/lib/organization'

export const Route = createFileRoute('/onboarding')({ component: OnboardingPage })
function slugify(value: string) { return value.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') }

function OnboardingPage() {
  const navigate = useNavigate()
  const [companyName, setCompanyName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const context = await syncOrganizationContextFromSession()
        if (!mounted) return
        if (!context.authenticated) return navigate({ to: '/login', replace: true })
        if (context.organization && !context.onboardingRequired) return navigate({ to: '/dashboard', replace: true })
      } finally {
        if (mounted) setChecking(false)
      }
    })()
    return () => { mounted = false }
  }, [navigate])

  const normalizedSlug = useMemo(() => slugify(slug), [slug])
  const handleCompanyNameChange = (value: string) => { setCompanyName(value); if (!slugEdited) setSlug(slugify(value)) }
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    const cleanName = companyName.trim()
    const cleanSlug = slugify(slug || companyName)
    if (cleanName.length < 2) return setError('Company name must be at least 2 characters')
    if (cleanSlug.length < 3) return setError('Slug must be at least 3 characters')
    setLoading(true)
    try {
      await completeOrganizationOnboarding({ companyName: cleanName, slug: cleanSlug })
      navigate({ to: '/dashboard', replace: true })
    } catch (err: any) {
      setError(err?.message || 'Failed to complete onboarding')
    } finally { setLoading(false) }
  }
  if (checking) return null
  return <div className="flex min-h-svh items-center justify-center px-4"><div className="w-full max-w-md space-y-6"><div className="text-center"><h1 className="text-2xl font-bold">Set Up Workspace</h1><p className="text-sm text-muted-foreground">Set your company name and workspace slug to continue.</p></div><form onSubmit={handleSubmit} className="rounded-xl border bg-card p-6 shadow-sm"><FieldGroup>{error ? <Field><Alert><AlertDescription>{error}</AlertDescription></Alert></Field> : null}<Field><FieldLabel htmlFor="companyName">Company Name</FieldLabel><Input id="companyName" value={companyName} onChange={(event) => handleCompanyNameChange(event.target.value)} required /></Field><Field><FieldLabel htmlFor="slug">Workspace Slug</FieldLabel><Input id="slug" value={slug} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value) }} required /><p className="mt-2 text-xs text-muted-foreground">URL slug preview: <strong>{normalizedSlug || '-'}</strong></p></Field><Field><Button type="submit" disabled={loading} className="w-full">{loading ? 'Saving...' : 'Continue to Dashboard'}</Button></Field></FieldGroup></form></div></div>
}
