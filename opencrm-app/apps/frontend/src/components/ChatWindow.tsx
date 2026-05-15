import { useState, useEffect, useMemo, useRef } from 'react'
import { Button } from './ui/button'
import { Search, MoreVertical, Send, Sparkles, Loader2, ChevronDown, ChevronUp, History, Bot, User, AlertCircle, CheckCircle2, Clock3, Paperclip, FileText, Receipt, SmilePlus, Wand2 } from 'lucide-react'
import { conversations } from '../lib/api'
import { MessageItem, type MessageProps } from './MessageItem'

interface Conversation {
  id: string
  meta: { sender: { name: string; email?: string }; assignee?: { name: string } }
  status: 'open' | 'resolved' | 'pending'
  messaging_window_expires_at?: string
  is_within_messaging_window?: boolean
}

type ActivityNoteSubtype = 'attachment' | 'template' | 'invoice' | 'emoji' | 'ai-suggestion' | 'quick-reply' | 'message'

export type ChatActivityEvent = {
  id: string
  label: string
  tone: 'ai' | 'human' | 'handover' | 'done'
  created_at: string
  kind?: ActivityNoteKind
  subtype?: ActivityNoteSubtype
}

interface Props {
  conversation: Conversation | null
  showHeader?: boolean
  showComposer?: boolean
  refreshToken?: number
  activityEvents?: ChatActivityEvent[]
  externalMessages?: MessageProps[] | null
}

interface MessagePaginationState {
  nextCursor: string | null
  hasMoreBefore: boolean
}

type ActivityNoteKind = 'toggle' | 'pending' | 'success' | 'warning' | 'note'

type TimelineEntry =
  | { type: 'date'; key: string; label: string }
  | { type: 'unread'; key: string; label: string }
  | { type: 'event'; key: string; label: string; tone: 'ai' | 'human' | 'handover' | 'done'; subtle?: boolean; noteKind?: ActivityNoteKind; noteSubtype?: ActivityNoteSubtype }
  | { type: 'message'; key: string; item: MessageProps }

function formatTimelineDate(value?: string) {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

function toDateKey(value?: string) {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) return 'unknown-date'
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

function resolveConversationEvent(conversation: Conversation | null) {
  if (!conversation) return null
  if (conversation.status === 'resolved') {
    return {
      label: 'Conversation marked as resolved.',
      tone: 'done' as const,
    }
  }
  if (conversation.status === 'pending') {
    return {
      label: 'Conversation is waiting for handover follow-up.',
      tone: 'handover' as const,
    }
  }
  if (conversation.meta.assignee?.name) {
    return {
      label: `Taken over by ${conversation.meta.assignee.name}.`,
      tone: 'human' as const,
    }
  }
  return {
    label: 'AI assistant is handling this conversation.',
    tone: 'ai' as const,
  }
}

function toTimestamp(value?: string) {
  const date = value ? new Date(value) : new Date()
  const time = date.getTime()
  return Number.isNaN(time) ? Date.now() : time
}

function isGroupableContentType(message: MessageProps | null) {
  if (!message) return false
  const contentType = message.content_type || 'text'
  if (message.reply_to) return false
  if (contentType === 'text') return true
  if (contentType === 'interactive' || contentType === 'template') return false
  if (contentType === 'image' || contentType === 'video') {
    return Boolean(message.message?.trim())
  }
  return false
}

function shouldGroupMessages(previous: MessageProps | null, next: MessageProps | null) {
  if (!previous || !next) return false
  if (previous.message_type !== next.message_type) return false
  if (previous.content_type !== next.content_type) return false
  if (!isGroupableContentType(previous) || !isGroupableContentType(next)) return false
  const gapMs = Math.abs(toTimestamp(next.created_at) - toTimestamp(previous.created_at))
  return gapMs <= 5 * 60 * 1000
}

export default function ChatWindow({ conversation, showHeader = true, showComposer = true, refreshToken = 0, activityEvents = [], externalMessages = null }: Props) {
  const [messages, setMessages] = useState<MessageProps[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [suggesting, setSuggesting] = useState(false)
  const [visibleCount, setVisibleCount] = useState(24)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [pagination, setPagination] = useState<MessagePaginationState>({
    nextCursor: null,
    hasMoreBefore: false,
  })
  const [isNearBottom, setIsNearBottom] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (externalMessages) {
      setMessages(externalMessages)
      return
    }
    if (conversation) loadMessages(); else setMessages([])
  }, [conversation?.id, externalMessages, refreshToken])
  useEffect(() => {
    setVisibleCount(24)
    setIsNearBottom(true)
    setPagination({ nextCursor: null, hasMoreBefore: false })
  }, [conversation?.id])
  useEffect(() => { if (isNearBottom) bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, visibleCount, isNearBottom])
  useEffect(() => {
    if (!conversation || externalMessages) return
    const interval = setInterval(() => { loadMessages(true) }, 5000)
    return () => clearInterval(interval)
  }, [conversation?.id, externalMessages])

  const loadMessages = async (silent = false) => {
    if (!conversation) return
    if (!silent) setLoading(true)
    try {
      const res: any = await conversations.getMessages(conversation.id, { limit: 50, direction: 'before' })
      const msgs = res.results?.messages || res.payload || []
      const page = res.results?.page || res.page || null
      setMessages(msgs)
      setPagination({
        nextCursor: page?.nextCursor || page?.cursor || null,
        hasMoreBefore: Boolean(page?.hasMoreBefore || page?.has_more_before || false),
      })
    } catch (e) {
      console.error('Failed to load messages:', e)
    } finally {
      if (!silent) setLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!message.trim() || !conversation) return

    setSending(true)
    try {
      const tempId = `temp_${Date.now()}`
      const optimisticMsg: MessageProps = {
        id: tempId,
        message,
        message_type: 'outgoing',
        content_type: 'text',
        created_at: new Date().toISOString(),
        status: 'sending',
      }
      setMessages((prev) => [...prev, optimisticMsg])

      await conversations.sendMessage(conversation.id, {
        content: message,
        message_type: 'outgoing',
      })

      setMessage('')
      loadMessages(true)
    } catch (error) {
      console.error('Failed to send message:', error)
      setMessages((prev) => prev.filter((m) => m.id !== `temp_${Date.now()}`))
      loadMessages(true)
    } finally {
      setSending(false)
    }
  }

  const handleSuggestReply = async () => {
    if (!conversation) return
    setSuggesting(true)
    try {
      const data: any = await conversations.suggestReply(conversation.id)
      if (data.suggestion) {
        setMessage(data.suggestion)
      }
    } catch (error) {
      console.error('Failed to get suggestion:', error)
    } finally {
      setSuggesting(false)
    }
  }

  const handleLoadOlder = async () => {
    if (loadingOlder) return
    setLoadingOlder(true)
    try {
      if (conversation && pagination.hasMoreBefore && pagination.nextCursor) {
        const res: any = await conversations.getMessages(conversation.id, {
          cursor: pagination.nextCursor,
          limit: 50,
          direction: 'before',
        })
        const olderMessages = res.results?.messages || res.payload || []
        const page = res.results?.page || res.page || null
        if (olderMessages.length > 0) {
          setMessages((current) => {
            const seen = new Set(current.map((item) => item.id))
            const dedupedOlder = olderMessages.filter((item: MessageProps) => !seen.has(item.id))
            return [...dedupedOlder, ...current]
          })
        } else {
          setVisibleCount((current) => current + 20)
        }
        setPagination({
          nextCursor: page?.nextCursor || page?.cursor || null,
          hasMoreBefore: Boolean(page?.hasMoreBefore || page?.has_more_before || false),
        })
      } else {
        window.setTimeout(() => {
          setVisibleCount((current) => current + 20)
        }, 300)
      }
    } catch (error) {
      console.error('Failed to load older messages:', error)
      setVisibleCount((current) => current + 20)
    } finally {
      window.setTimeout(() => setLoadingOlder(false), 150)
    }
  }

  const handleJumpToLatest = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    setIsNearBottom(true)
  }

  const visibleMessages = useMemo(() => messages.slice(Math.max(0, messages.length - visibleCount)), [messages, visibleCount])
  const hasOlderMessages = pagination.hasMoreBefore || messages.length > visibleMessages.length
  const hiddenMessageCount = Math.max(0, messages.length - visibleMessages.length)
  const unreadMessageId = useMemo(() => visibleMessages.find((item) => item.message_type === 'incoming' && item.status !== 'read')?.id || null, [visibleMessages])
  const conversationEvent = useMemo(() => resolveConversationEvent(conversation), [conversation])
  const timelineEntries = useMemo<TimelineEntry[]>(() => {
    const entries: TimelineEntry[] = []
    let previousDateKey: string | null = null

    const flowItems: Array<
      | { itemType: 'event'; key: string; label: string; tone: 'ai' | 'human' | 'handover' | 'done'; subtle?: boolean; noteKind?: ActivityNoteKind; noteSubtype?: ActivityNoteSubtype; createdAt: string }
      | { itemType: 'message'; key: string; item: MessageProps; createdAt: string }
    > = []

    if (conversationEvent) {
      flowItems.push({
        itemType: 'event',
        key: `event-${conversation?.id || 'unknown'}`,
        label: conversationEvent.label,
        tone: conversationEvent.tone,
        subtle: false,
        createdAt: visibleMessages[0]?.created_at || new Date().toISOString(),
      })
    }

    activityEvents.forEach((event) => {
      flowItems.push({
        itemType: 'event',
        key: `activity-${event.id}`,
        label: event.label,
        tone: event.tone,
        subtle: true,
        noteKind: event.kind,
        noteSubtype: event.subtype,
        createdAt: event.created_at,
      })
    })

    visibleMessages.forEach((item) => {
      flowItems.push({
        itemType: 'message',
        key: item.id,
        item,
        createdAt: item.created_at,
      })
    })

    flowItems.sort((a, b) => toTimestamp(a.createdAt) - toTimestamp(b.createdAt))

    flowItems.forEach((entry) => {
      const currentDateKey = toDateKey(entry.createdAt)
      if (currentDateKey !== previousDateKey) {
        entries.push({
          type: 'date',
          key: `date-${currentDateKey}`,
          label: formatTimelineDate(entry.createdAt),
        })
        previousDateKey = currentDateKey
      }

      if (entry.itemType === 'message' && unreadMessageId && entry.item.id === unreadMessageId) {
        entries.push({
          type: 'unread',
          key: `unread-${entry.item.id}`,
          label: 'Unread messages',
        })
      }

      if (entry.itemType === 'event') {
        entries.push({
          type: 'event',
          key: entry.key,
          label: entry.label,
          tone: entry.tone,
          subtle: entry.subtle,
          noteKind: entry.noteKind,
          noteSubtype: entry.noteSubtype,
        })
        return
      }

      entries.push({ type: 'message', key: entry.key, item: entry.item })
    })

    return entries
  }, [activityEvents, conversation?.id, conversationEvent, unreadMessageId, visibleMessages])
  const isWindowClosed = conversation?.status === 'resolved'

  if (!conversation) return <div className="flex-1 flex items-center justify-center flex-col gap-4 bg-gray-50/50"><div className="text-6xl grayscale opacity-50">💬</div><div className="text-lg font-medium text-muted-foreground text-center">Select a conversation to start messaging</div></div>

  return (
    <div className="flex-1 flex flex-col h-full bg-white relative">
      {showHeader ? <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">{conversation.meta.sender.name.charAt(0).toUpperCase()}</div><div><h2 className="text-lg font-semibold text-gray-900 leading-tight">{conversation.meta.sender.name}</h2><div className="flex items-center gap-2 text-xs text-gray-500"><span className={`w-2 h-2 rounded-full ${conversation.status === 'open' ? 'bg-green-500' : 'bg-gray-300'}`} /><span>{conversation.meta.sender.email || 'WhatsApp User'}</span></div></div></div>
        <div className="flex gap-1"><Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-600"><Search size={20} /></Button><Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-600"><MoreVertical size={20} /></Button></div>
      </div> : null}
      <div
        ref={scrollRef}
        onScroll={(event) => {
          const target = event.currentTarget
          const distanceFromBottom = target.scrollHeight - target.scrollTop - target.clientHeight
          setIsNearBottom(distanceFromBottom < 120)
        }}
        className="flex-1 overflow-y-auto px-6 py-4 bg-slate-50 relative"
      >
        {loading && messages.length === 0 ? <div className="absolute inset-0 flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={32} /></div> : messages.length === 0 ? <div className="flex h-full items-center justify-center text-center text-muted-foreground"><div><div className="text-5xl mb-3 opacity-20">📨</div><div className="text-lg font-medium">No messages yet</div><div className="text-sm mt-1 opacity-60">Start the conversation by sending a message</div></div></div> : <div className="space-y-3">
          <div className="sticky top-0 z-[1] -mx-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-[11px] text-slate-500 shadow-sm backdrop-blur">
            <div className="inline-flex items-center gap-1.5">
              <History size={12} className="text-slate-400" />
              <span>{hiddenMessageCount > 0 ? `${hiddenMessageCount} pesan lama disembunyikan` : 'Menampilkan histori terbaru'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {hasOlderMessages ? <button type="button" onClick={() => void handleLoadOlder()} className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60" disabled={loadingOlder}><ChevronUp size={12} />{loadingOlder ? 'Loading...' : 'Load previous'}</button> : <span className="text-[10px] text-slate-400">Semua histori sudah tampil</span>}
              {!isNearBottom ? <button type="button" onClick={handleJumpToLatest} className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 font-medium text-emerald-700 hover:bg-emerald-100"><ChevronDown size={12} />Jump latest</button> : null}
            </div>
          </div>
          <div className="space-y-2">
            {timelineEntries.map((entry, index) => {
              if (entry.type === 'date') {
                return (
                  <div key={entry.key} className="flex items-center gap-3 py-2">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-500 shadow-sm">
                      {entry.label}
                    </span>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>
                )
              }

              if (entry.type === 'unread') {
                return (
                  <div key={entry.key} className="flex items-center gap-3 py-1">
                    <div className="h-px flex-1 bg-rose-200" />
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-600">
                      {entry.label}
                    </span>
                    <div className="h-px flex-1 bg-rose-200" />
                  </div>
                )
              }

              if (entry.type === 'event') {
                const toneClass =
                  entry.tone === 'done'
                    ? entry.subtle
                      ? 'text-emerald-600'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : entry.tone === 'handover'
                      ? entry.subtle
                        ? 'text-amber-600'
                        : 'border-amber-200 bg-amber-50 text-amber-700'
                      : entry.tone === 'human'
                        ? entry.subtle
                          ? 'text-sky-600'
                          : 'border-sky-200 bg-sky-50 text-sky-700'
                        : entry.subtle
                          ? 'text-violet-600'
                          : 'border-violet-200 bg-violet-50 text-violet-700'
                if (entry.subtle) {
                  const icon = entry.noteSubtype === 'attachment'
                    ? <Paperclip size={12} />
                    : entry.noteSubtype === 'template'
                      ? <FileText size={12} />
                      : entry.noteSubtype === 'invoice'
                        ? <Receipt size={12} />
                        : entry.noteSubtype === 'emoji'
                          ? <SmilePlus size={12} />
                          : entry.noteSubtype === 'ai-suggestion' || entry.noteSubtype === 'quick-reply'
                            ? <Wand2 size={12} />
                            : entry.noteKind === 'toggle'
                              ? (entry.tone === 'ai' ? <Bot size={12} /> : <User size={12} />)
                              : entry.noteKind === 'pending'
                                ? <Clock3 size={12} />
                                : entry.noteKind === 'warning'
                                  ? <AlertCircle size={12} />
                                  : entry.noteKind === 'success'
                                    ? <CheckCircle2 size={12} />
                                    : <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                  return (
                    <div key={entry.key} className="flex items-center gap-3 py-1.5">
                      <div className="h-px flex-1 bg-slate-200/80" />
                      <div className={`inline-flex items-center gap-2 text-[11px] ${toneClass}`}>
                        {icon}
                        <span>{entry.label}</span>
                      </div>
                      <div className="h-px flex-1 bg-slate-200/80" />
                    </div>
                  )
                }

                return (
                  <div key={entry.key} className="flex justify-center py-1">
                    <div className={`rounded-full border px-3 py-1 text-[11px] font-medium shadow-sm ${toneClass}`}>
                      {entry.label}
                    </div>
                  </div>
                )
              }

              if (entry.type === 'message') {
                const previousMessage = timelineEntries[index - 1]?.type === 'message' ? timelineEntries[index - 1].item : null
                const nextMessage = timelineEntries[index + 1]?.type === 'message' ? timelineEntries[index + 1].item : null
                const groupedWithPrevious = shouldGroupMessages(previousMessage, entry.item)
                const groupedWithNext = shouldGroupMessages(entry.item, nextMessage)
                return (
                  <MessageItem
                    key={entry.key}
                    item={entry.item}
                    groupedWithPrevious={groupedWithPrevious}
                    groupedWithNext={groupedWithNext}
                  />
                )
              }

              return null
            })}
          </div>
          <div ref={bottomRef} />
        </div>}
      </div>
      {showComposer ? <>
      {conversation.is_within_messaging_window === false ? <div className="bg-yellow-50 px-6 py-2 text-xs text-yellow-800 border-t border-yellow-100 flex justify-center">⚠️ 24-hour messaging window has expred. You can only send template messages.</div> : null}
      <div className="p-4 border-t border-gray-100 bg-white"><div className="flex gap-3 items-end"><div className="relative flex-1"><textarea value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage() } }} placeholder="Type your message..." className="w-full min-h-[44px] max-h-[120px] py-3 px-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition resize-none text-sm" rows={1} />{suggesting ? <div className="absolute right-3 top-3"><Loader2 className="animate-spin text-indigo-500" size={16} /></div> : null}</div><div className="flex flex-col gap-2"><Button variant="outline" size="icon" onClick={handleSuggestReply} disabled={suggesting || sending || isWindowClosed} title="AI Suggested Reply" className="h-[44px] w-[44px] rounded-xl text-purple-600 border-purple-100 hover:bg-purple-50 hover:border-purple-200 transition"><Sparkles size={20} className={suggesting ? 'animate-pulse' : ''} /></Button><Button onClick={handleSendMessage} disabled={sending || !message.trim() || isWindowClosed} className="h-[44px] w-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition p-0 flex items-center justify-center">{sending ? <Loader2 className="animate-spin text-white" size={20} /> : <Send className="text-white ml-0.5" size={20} />}</Button></div></div><div className="text-[10px] text-gray-400 mt-2 text-center">Press Enter to send, Shift + Enter for new line</div></div>
      </> : null}
    </div>
  )
}
