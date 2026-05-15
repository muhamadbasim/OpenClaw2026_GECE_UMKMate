const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:3010/api'
const ORG_SLUG_COOKIE_KEY = 'scalechat_org_slug'
const APP_ID_COOKIE_KEY = 'scalechat_app_id'
const ORG_ID_COOKIE_KEY = 'scalechat_org_id'
const ORG_NAME_COOKIE_KEY = 'scalechat_org_name'

export interface Organization { id: string; name: string; slug: string; appId?: string }

type AuthContextResponse = { onboardingRequired?: boolean; organization?: { id?: string; name?: string; slug?: string; appId?: string } | null; error?: string }

function setCookie(key: string, value: string, maxAgeSeconds = 60 * 60 * 24 * 30) {
  if (typeof document === 'undefined' || !value) return
  document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax`
}
function getCookie(key: string): string | null {
  if (typeof document === 'undefined') return null
  const cookies = document.cookie.split(';')
  for (const cookiePart of cookies) {
    const [rawKey, ...rawValue] = cookiePart.trim().split('=')
    if (rawKey !== key) continue
    const value = rawValue.join('=')
    return value ? decodeURIComponent(value) : null
  }
  return null
}
export function getOrgSlugFromCookie() { return getCookie(ORG_SLUG_COOKIE_KEY) }
export function getAppIdFromCookie() { return getCookie(APP_ID_COOKIE_KEY) }
export function persistOrganizationContext(org: Pick<Organization, 'id' | 'slug' | 'name' | 'appId'>) {
  const resolvedAppId = org.appId || (typeof localStorage !== 'undefined' ? localStorage.getItem('scalechat_app_id') || org.slug : org.slug)
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('scalechat_org_id', org.id)
    localStorage.setItem('scalechat_org_slug', org.slug)
    localStorage.setItem('scalechat_org_name', org.name)
    localStorage.setItem('scalechat_app_slug', org.slug)
    localStorage.setItem('scalechat_app_id', resolvedAppId)
  }
  setCookie(ORG_ID_COOKIE_KEY, org.id)
  setCookie(ORG_SLUG_COOKIE_KEY, org.slug)
  setCookie(ORG_NAME_COOKIE_KEY, org.name)
  setCookie(APP_ID_COOKIE_KEY, resolvedAppId)
}
export async function syncOrganizationContextFromSession(): Promise<{ authenticated: boolean; onboardingRequired: boolean; organization: Pick<Organization, 'id' | 'slug' | 'name' | 'appId'> | null }> {
  const response = await fetch(`${API_BASE}/auth/context`, { credentials: 'include' })
  const payload = (await response.json().catch(() => null)) as AuthContextResponse | null
  if (response.status === 401 || !response.ok) return { authenticated: false, onboardingRequired: false, organization: null }
  const rawOrganization = payload?.organization
  if (rawOrganization && rawOrganization.id && rawOrganization.name && rawOrganization.slug) {
    const organization = { id: String(rawOrganization.id), name: String(rawOrganization.name), slug: String(rawOrganization.slug), appId: rawOrganization.appId ? String(rawOrganization.appId) : undefined }
    persistOrganizationContext(organization)
    return { authenticated: true, onboardingRequired: false, organization }
  }
  return { authenticated: true, onboardingRequired: Boolean(payload?.onboardingRequired), organization: null }
}
export async function completeOrganizationOnboarding(input: { companyName: string; slug: string }) {
  const response = await fetch(`${API_BASE}/auth/onboarding`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(input) })
  const payload = (await response.json().catch(() => null)) as AuthContextResponse | null
  if (!response.ok || !payload?.organization?.id || !payload.organization.name || !payload.organization.slug) throw new Error(payload?.error || 'Failed to complete onboarding')
  const normalized = { id: String(payload.organization.id), name: String(payload.organization.name), slug: String(payload.organization.slug), appId: payload.organization.appId ? String(payload.organization.appId) : undefined }
  persistOrganizationContext(normalized)
  return normalized
}
