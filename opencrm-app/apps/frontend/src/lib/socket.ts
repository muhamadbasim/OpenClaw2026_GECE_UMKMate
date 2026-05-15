import { toUiMessage, type UiMessage } from '@/lib/chat'

type SocketEventName = 'message:created' | 'ai:suggestion' | 'conversation:read'
type SocketCallback = (data: any) => void

export type SocketMessagePayload = {
  id: string
  conversationId: string | null
  content: string
  message: string
  messageType: 'incoming' | 'outgoing'
  contentType: string
  createdAt: string
  status: string
  sender: any
  private: boolean
  contentAttributes?: Record<string, unknown>
  additionalAttributes?: Record<string, unknown>
  media?: any
  attachments?: any[]
  replyTo?: any
  raw: any
}

export type SocketApiMessage = {
  id: string
  content: string
  message: string
  message_type: 'incoming' | 'outgoing'
  created_at: string
  conversation_id: string
  sender: any
  private: boolean
  status: string
  content_type: string
  content_attributes?: Record<string, unknown>
  additional_attributes?: Record<string, unknown>
  media?: any
  attachments?: any[]
  reply_to?: any
  source: 'api'
}

type OptimisticComparableMessage = {
  id: string
  status?: string
  source?: string
  message?: string
  content?: string
  message_type?: string
}

function toText(value: unknown): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return ''
}

const listeners: Record<SocketEventName, Set<SocketCallback>> = {
  'message:created': new Set(),
  'ai:suggestion': new Set(),
  'conversation:read': new Set(),
}

const joinedConversations = new Set<string>()

function subscribe(event: SocketEventName, cb: SocketCallback) {
  listeners[event].add(cb)
  return () => {
    listeners[event].delete(cb)
  }
}

function emit(event: SocketEventName, data: any) {
  listeners[event].forEach((cb) => {
    try {
      cb(data)
    } catch (error) {
      console.error(`Socket listener failed for ${event}:`, error)
    }
  })
}

export function connectSocket() {
  return {
    emit,
    on: (event: SocketEventName, cb: SocketCallback) => subscribe(event, cb),
    off: (event: SocketEventName, cb: SocketCallback) => {
      listeners[event].delete(cb)
    },
  }
}

export function onMessageCreated(cb: (data: any) => void) {
  return subscribe('message:created', cb)
}

export function onAISuggestion(cb: (data: any) => void) {
  return subscribe('ai:suggestion', cb)
}

export function onConversationRead(cb: (data: any) => void) {
  return subscribe('conversation:read', cb)
}

export function joinConversation(conversationId: string) {
  if (conversationId) joinedConversations.add(conversationId)
}

export function leaveConversation(conversationId: string) {
  if (conversationId) joinedConversations.delete(conversationId)
}

export function removeAllListeners() {
  listeners['message:created'].clear()
  listeners['ai:suggestion'].clear()
  listeners['conversation:read'].clear()
}

export function resolveSocketConversationId(payload: any): string | null {
  return toText(payload?.conversation_id || payload?.conversation?.id || payload?.conversationId) || null
}

export function resolveSocketSuggestion(payload: any): string {
  return toText(payload?.suggestion || payload?.reply || payload?.text)
}

export function normalizeSocketMessagePayload(payload: any): SocketMessagePayload {
  return {
    id: toText(payload?.id) || `socket-${Date.now()}`,
    conversationId: resolveSocketConversationId(payload),
    content: toText(payload?.content),
    message: toText(payload?.message),
    messageType: payload?.message_type === 'outgoing' ? 'outgoing' : 'incoming',
    contentType: toText(payload?.content_type) || 'text',
    createdAt: toText(payload?.created_at) || new Date().toISOString(),
    status: toText(payload?.status) || 'delivered',
    sender: payload?.sender,
    private: Boolean(payload?.private),
    contentAttributes: payload?.content_attributes,
    additionalAttributes: payload?.additional_attributes,
    media: payload?.media,
    attachments: Array.isArray(payload?.attachments) ? payload.attachments : undefined,
    replyTo: payload?.reply_to || payload?.in_reply_to,
    raw: payload,
  }
}

export function socketPayloadToApiMessage(payload: SocketMessagePayload, fallbackConversationId?: string | null): SocketApiMessage {
  return {
    id: payload.id,
    content: payload.content,
    message: payload.message,
    message_type: payload.messageType,
    created_at: payload.createdAt,
    conversation_id: payload.conversationId || fallbackConversationId || '',
    sender: payload.sender,
    private: payload.private,
    status: payload.status,
    content_type: payload.contentType,
    content_attributes: payload.contentAttributes,
    additional_attributes: payload.additionalAttributes,
    media: payload.media,
    attachments: payload.attachments,
    reply_to: payload.replyTo,
    source: 'api',
  }
}

export function socketEventToApiMessage(payload: any, fallbackConversationId?: string | null): SocketApiMessage {
  return socketPayloadToApiMessage(normalizeSocketMessagePayload(payload), fallbackConversationId)
}

export function socketEventToUiMessage(payload: any, fallbackConversationId?: string | null): UiMessage {
  return toUiMessage(socketEventToApiMessage(payload, fallbackConversationId))
}

export function resolveSocketMessageBody(payload: SocketMessagePayload | any): string {
  return toText(payload?.message) || toText(payload?.content)
}

export function isMatchingOptimisticOutgoing(
  candidate: OptimisticComparableMessage,
  delivered: SocketMessagePayload | any,
): boolean {
  const candidateBody = resolveSocketMessageBody(candidate).trim()
  const deliveredBody = resolveSocketMessageBody(delivered).trim()
  if (!candidateBody || !deliveredBody) return false
  return (
    candidate.source === 'local' &&
    candidate.status === 'sending' &&
    candidate.message_type === 'outgoing' &&
    candidateBody === deliveredBody
  )
}

export function reconcileOptimisticList<T extends OptimisticComparableMessage>(
  items: T[],
  delivered: SocketMessagePayload | any,
): T[] {
  return items.filter((item) => !isMatchingOptimisticOutgoing(item, delivered))
}

export function emitMessageCreated(data: any) {
  const conversationId = resolveSocketConversationId(data)
  if (conversationId && joinedConversations.size > 0 && !joinedConversations.has(conversationId)) return
  emit('message:created', data)
}

export function emitAISuggestion(data: any) {
  const conversationId = resolveSocketConversationId(data)
  if (conversationId && joinedConversations.size > 0 && !joinedConversations.has(conversationId)) return
  emit('ai:suggestion', data)
}
