import { getAppIdFromCookie, getOrgSlugFromCookie } from './organization'
export const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:3010/api'
function getAuthHeaders(): HeadersInit {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('scalechat_token') : null
  const orgSlug = getOrgSlugFromCookie() || (typeof localStorage !== 'undefined' ? localStorage.getItem('scalechat_org_slug') : null)
  const appId = getAppIdFromCookie() || (typeof localStorage !== 'undefined' ? localStorage.getItem('scalechat_app_id') : null)
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(orgSlug && { 'X-Org-Slug': orgSlug }),
    ...(appId && { 'X-App-Id': appId }),
  }
}
async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, { credentials: 'include', ...options, headers: { ...getAuthHeaders(), ...options?.headers } })
  if (!response.ok) {
    const payload = await response.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(String((payload as any).error || `HTTP ${response.status}`))
  }
  return response.json() as Promise<T>
}
function toQueryString(params?: Record<string, string | number | boolean | null | undefined>) {
  const search = new URLSearchParams()
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return
    search.set(key, String(value))
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

export type ConversationMessagesQuery = {
  cursor?: string | null
  limit?: number
  direction?: 'before' | 'after'
}

export const conversations = {
  list: () => apiRequest<any>('/conversations'),
  get: (id: string) => apiRequest<any>(`/conversations/${id}`),
  getMessages: (id: string, query?: ConversationMessagesQuery) =>
    apiRequest<any>(`/conversations/${id}/messages${toQueryString({
      cursor: query?.cursor,
      limit: query?.limit,
      direction: query?.direction,
    })}`),
  getContactDetail: (id: string) => apiRequest<any>(`/conversations/${id}/contact-detail`),
  sendMessage: (id: string, body: { content: string; message_type: 'incoming' | 'outgoing' }) =>
    apiRequest<any>(`/conversations/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  markRead: (id: string) => apiRequest<any>(`/conversations/${id}/read`, {
    method: 'POST',
  }),
  suggestReply: (id: string) => apiRequest<any>(`/conversations/${id}/suggest-reply`, {
    method: 'POST',
  }),
}
export const ai = {
  getSuggestion: (conversationId: string) =>
    apiRequest<any>(`/ai/conversations/${conversationId}/suggestion`, {
      method: 'POST',
    }),
}
export const routing = {
  route: (conversationId: string) =>
    apiRequest<any>(`/routing/conversations/${conversationId}/route`, {
      method: 'POST',
    }),
}
export const customers = {
  list: () => apiRequest<any>('/customers'),
  get: (id: string) => apiRequest<any>(`/customers/${id}`),
}
export const handover = { getQueue: () => apiRequest<any>('/handover/queue') }
export const orders = {
  list: () => apiRequest<any>('/orders'),
  getOpenCart: (conversationId: string) => apiRequest<any>(`/orders/open-cart/${conversationId}`),
}
