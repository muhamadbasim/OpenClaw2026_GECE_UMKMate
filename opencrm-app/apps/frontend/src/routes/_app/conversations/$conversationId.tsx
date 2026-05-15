import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { AlertCircle, Bot, Globe, Instagram, Loader2, MessageCircle, Music2, RefreshCcw, Send } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MessageItem } from '@/components/MessageItem'
import { conversations } from '@/lib/api'
import { dedupeApiMessages, type ApiMessage, isRecord, markApiIncomingMessagesRead, shouldGroupMessages, shouldHideWorkflowTrace, sortApiMessages, toMessageProps } from '@/lib/chat'
import { connectSocket, emitAISuggestion, emitMessageCreated, joinConversation, leaveConversation, onAISuggestion, onMessageCreated, reconcileOptimisticList, resolveSocketConversationId, resolveSocketSuggestion, socketEventToApiMessage } from '@/lib/socket'

export const Route = createFileRoute('/_app/conversations/$conversationId')({ component: ConversationView })

interface Conversation {
  id: string
  status: 'open' | 'resolved' | 'pending'
  channel_type: 'whatsapp' | 'instagram' | 'tiktok' | 'web'
  meta: { sender: { id: string; name: string; email?: string; phone_number?: string }; assignee?: { id: string; name: string } }
}

function ConversationView() {
  const { conversationId } = Route.useParams()
  const navigate = useNavigate()
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<ApiMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [newMessage, setNewMessage] = useState('')
  const [failedDraft, setFailedDraft] = useState<string | null>(null)
  const [aiSuggestion, setAiSuggestion] = useState('')
  const [loadingAI, setLoadingAI] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void loadConversation()
    void loadMessages()
    void conversations.markRead(conversationId).catch((error) => {
      console.warn('Failed to persist conversation read state:', error)
    })
  }, [conversationId])

  useEffect(() => {
    connectSocket()
    joinConversation(conversationId)

    const unsubscribeMessage = onMessageCreated((data) => {
      const incoming: ApiMessage = socketEventToApiMessage(data, conversationId)
      if (incoming.conversation_id !== conversationId) return
      setMessages((current) => {
        const reconciled = reconcileOptimisticList(current, incoming)
        return markApiIncomingMessagesRead(sortApiMessages(dedupeApiMessages([...reconciled, incoming])))
      })
    })

    const unsubscribeSuggestion = onAISuggestion((data) => {
      if (resolveSocketConversationId(data) !== conversationId) return
      setAiSuggestion(resolveSocketSuggestion(data) || '')
    })

    return () => {
      leaveConversation(conversationId)
      unsubscribeMessage?.()
      unsubscribeSuggestion?.()
    }
  }, [conversationId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadConversation = async () => {
    try {
      const data: any = await conversations.get(conversationId)
      setConversation(data)
    } catch (error) {
      console.error('Failed to load conversation:', error)
    }
  }

  const loadMessages = async () => {
    try {
      const data: any = await conversations.getMessages(conversationId)
      const rawMessages = data?.results?.messages || data?.payload || data || []
      const filtered = Array.isArray(rawMessages)
        ? rawMessages.filter((item) => isRecord(item) && !shouldHideWorkflowTrace(item)) as ApiMessage[]
        : []
      setMessages((current) => {
        const localFailed = current.filter((item) => item.source === 'local' && item.status === 'failed')
        return markApiIncomingMessagesRead(sortApiMessages(dedupeApiMessages([...filtered, ...localFailed])))
      })
    } catch (error) {
      console.error('Failed to load messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    const outgoingDraft = newMessage
    const retryTarget = messages.find((item) => item.source === 'local' && item.status === 'failed' && (item.message || item.content) === outgoingDraft)
    const optimisticId = retryTarget?.id || `detail-local-${Date.now()}`

    setFailedDraft(null)
    setMessages((current) => sortApiMessages(dedupeApiMessages([
      ...current.filter((item) => item.id !== optimisticId),
      {
        id: optimisticId,
        content: outgoingDraft,
        message: outgoingDraft,
        message_type: 'outgoing',
        created_at: new Date().toISOString(),
        conversation_id: conversationId,
        private: false,
        status: 'sending',
        content_type: 'text',
        source: 'local',
      },
    ])))

    try {
      await (conversations as any).sendMessage?.(conversationId, { content: outgoingDraft, message_type: 'outgoing' })
      emitMessageCreated({
        id: `detail-socket-${Date.now()}`,
        conversation_id: conversationId,
        conversation: { id: conversationId },
        message_type: 'outgoing',
        content_type: 'text',
        content: outgoingDraft,
        message: outgoingDraft,
        created_at: new Date().toISOString(),
        status: 'delivered',
      })
      setNewMessage('')
      setAiSuggestion('')
      setFailedDraft(null)
      void loadMessages()
    } catch (error) {
      console.error('Failed to send message:', error)
      setFailedDraft(outgoingDraft)
      setMessages((current) => current.map((item) => item.id === optimisticId
        ? { ...item, status: 'failed' }
        : item))
    } finally {
      setSending(false)
    }
  }

  const handleGetAISuggestion = async () => {
    setLoadingAI(true)
    try {
      const result: any = await (conversations as any).suggestReply?.(conversationId)
      const suggestion = result?.suggestion || ''
      setAiSuggestion(suggestion)
      if (suggestion) {
        emitAISuggestion({
          conversation_id: conversationId,
          conversation: { id: conversationId },
          suggestion,
        })
      }
    } catch (error) {
      console.error('Failed to get AI suggestion:', error)
    } finally {
      setLoadingAI(false)
    }
  }

  const handleUseAISuggestion = () => {
    setNewMessage(aiSuggestion)
    setAiSuggestion('')
  }

  const chatMessages = useMemo(() => messages.map(toMessageProps), [messages])

  const getChannelIcon = (type?: string) =>
    type === 'whatsapp' ? <MessageCircle size={20} className="text-green-500" />
      : type === 'instagram' ? <Instagram size={20} className="text-pink-600" />
        : type === 'tiktok' ? <Music2 size={20} className="text-black" />
          : <Globe size={20} className="text-gray-500" />

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui' }}>Loading conversation...</div>
  }

  return (
    <div style={{ fontFamily: 'system-ui', height: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      <header style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button onClick={() => navigate({ to: '/chat' })} style={{ padding: '0.5rem 1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>← Back</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {getChannelIcon(conversation?.channel_type)}
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{conversation?.meta.sender.name || 'Unknown'}</div>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{conversation?.meta.sender.email || conversation?.meta.sender.phone_number || 'No contact info'}</div>
        </div>
        <div style={{ padding: '0.5rem 0.85rem', background: conversation?.status === 'open' ? '#16a34a' : conversation?.status === 'pending' ? '#f59e0b' : '#64748b', color: 'white', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>{conversation?.status}</div>
      </header>

      {aiSuggestion ? (
        <div style={{ padding: '0.75rem 1.5rem', borderBottom: '1px solid #ddd6fe', background: '#f5f3ff' }}>
          <div style={{ maxWidth: '980px', margin: '0 auto', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6d28d9', fontSize: '0.9rem', flex: 1 }}>
              <Bot size={16} />
              <span>{aiSuggestion}</span>
            </div>
            <button onClick={handleUseAISuggestion} style={{ padding: '0.5rem 1rem', background: '#7c3aed', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Use suggestion</button>
          </div>
        </div>
      ) : null}

      {failedDraft ? (
        <div style={{ padding: '0.75rem 1.5rem', borderBottom: '1px solid #fde68a', background: '#fffbeb' }}>
          <div style={{ maxWidth: '980px', margin: '0 auto', display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#92400e', fontSize: '0.85rem' }}>
              <AlertCircle size={15} />
              <span>Draft terakhir gagal dikirim.</span>
            </div>
            <button
              type="button"
              onClick={() => setNewMessage(failedDraft)}
              style={{ padding: '0.45rem 0.85rem', background: 'white', color: '#92400e', border: '1px solid #fcd34d', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <RefreshCcw size={13} />
              Retry draft
            </button>
          </div>
        </div>
      ) : null}

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', background: '#f8fafc' }}>
        {chatMessages.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#64748b', marginTop: '2rem' }}>No messages yet</div>
        ) : (
          <div style={{ maxWidth: '980px', margin: '0 auto' }}>
            {chatMessages.map((msg, index) => {
              const previous = chatMessages[index - 1] || null
              const next = chatMessages[index + 1] || null
              return (
                <MessageItem
                  key={msg.id}
                  item={msg}
                  groupedWithPrevious={shouldGroupMessages(previous, msg)}
                  groupedWithNext={shouldGroupMessages(msg, next)}
                />
              )
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <form onSubmit={handleSendMessage} style={{ background: 'white', borderTop: '1px solid #e2e8f0', padding: '1rem 1.5rem' }}>
        <div style={{ maxWidth: '980px', margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
            <button type="button" onClick={handleGetAISuggestion} disabled={loadingAI} style={{ height: '42px', padding: '0 0.9rem', background: loadingAI ? '#e2e8f0' : '#f8fafc', color: loadingAI ? '#94a3b8' : '#6366f1', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '0.95rem', fontWeight: 700, cursor: loadingAI ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              {loadingAI ? <Loader2 size={16} className="animate-spin" /> : <Bot size={16} />}
            </button>
            <textarea
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value)
                if (failedDraft && e.target.value !== failedDraft) setFailedDraft(null)
              }}
              placeholder="Type your message..."
              disabled={sending}
              rows={2}
              style={{ flex: 1, padding: '0.75rem 1rem', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '0.95rem', outline: 'none', resize: 'none', minHeight: '42px', fontFamily: 'inherit' }}
            />
            <button type="submit" disabled={sending || !newMessage.trim()} style={{ height: '42px', padding: '0 1.1rem', background: sending || !newMessage.trim() ? '#cbd5e1' : '#4f46e5', color: 'white', border: 'none', borderRadius: '10px', fontSize: '0.95rem', fontWeight: 700, cursor: sending || !newMessage.trim() ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
