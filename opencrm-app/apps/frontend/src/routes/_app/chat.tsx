import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  AlertCircle,
  Bot,
  FileText,
  Filter,
  Loader2,
  MessageCircle,
  Paperclip,
  Send,
  Smile,
  Sparkles,
  User,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import ChatWindow, { type ChatActivityEvent } from '@/components/ChatWindow'
import ConversationList from '@/components/ConversationList'
import { OpenCrmAvatar } from '@/components/opencrm/shared'
import { conversations, orders } from '@/lib/api'
import { dedupeUiMessages, formatRelativeChatTime, inferIntentKeyFromText, LocalOutgoingMessage, markConversationReadLocallyInRows, markUiIncomingMessagesRead, matchesWhatsappProviderSelection, normalizeConversation, normalizeWhatsappProviderFilter, toChatWindowMessages, toText, toUiConversation, toUiMessage, toUiMessages, type ApiConversation, type ChatStatus, type UiAiAnalytics, type UiConversation, type UiMessage, type WhatsAppProviderFilter } from '@/lib/chat'
import { isPinned, sortConversationsWithPinned } from '@/lib/chat-preferences'
import { connectSocket, emitAISuggestion, emitMessageCreated, joinConversation, leaveConversation, onAISuggestion, onConversationRead, onMessageCreated, reconcileOptimisticList, resolveSocketConversationId, resolveSocketSuggestion, socketEventToUiMessage } from '@/lib/socket'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_app/chat')({
  validateSearch: (search): ChatSearch => ({
    conversation_id:
      typeof search.conversation_id === 'string'
        ? search.conversation_id
        : undefined,
    provider:
      typeof search.provider === 'string'
        ? normalizeWhatsappProviderFilter(search.provider)
        : 'all',
  }),
  component: ChatPage,
})

type ChatSearch = {
  conversation_id?: string
  provider?: WhatsAppProviderFilter
}

type ContactDetailSignalTone = 'positive' | 'neutral' | 'warning' | 'critical' | null

type ResolvedAiBanner = {
  analytics: UiAiAnalytics
}

type ApiContactDetail = {
  ai_summary?: { text?: string }
  live_signals?: {
    sentiment?: { value?: string; tone?: ContactDetailSignalTone }
    intent?: { value?: string; tone?: ContactDetailSignalTone }
    buying_stage?: { value?: string; tone?: ContactDetailSignalTone }
    churn_risk?: { value?: string; tone?: ContactDetailSignalTone }
  }
  customer?: {
    vip?: boolean
    repeat_orders?: number
    lifetime_value?: number
    city?: string
    timezone_label?: string
  }
}

type OpenCartItem = {
  id: string
  productName: string
  quantity: number
  lineTotal: number
}

type OpenCartDetail = {
  id: string
  items: OpenCartItem[]
  shippingFee: number
  shippingArea?: string
  grandTotal: number
  paymentMethod?: string
}

type AiSuggestionItem = {
  label: string
  text: string
  intentKey: string
}

const INTENT_SUGGESTION_LIBRARY: Record<string, AiSuggestionItem> = {
  greeting: {
    intentKey: 'greeting',
    label: 'Balas sapaan',
    text: 'Halo Kak, makasih sudah chat kami. Boleh dibantu untuk produk atau kebutuhan apa ya?',
  },
  product: {
    intentKey: 'product',
    label: 'Jelaskan produk',
    text: 'Siap Kak, saya bantu jelaskan detail produknya ya. Kakak mau fokus ke ukuran, bahan, atau varian warna?',
  },
  stock: {
    intentKey: 'stock',
    label: 'Konfirmasi stok',
    text: 'Untuk stok saat ini masih tersedia Kak. Kalau mau, saya cekkan jumlah terbaru sesuai varian yang Kakak pilih.',
  },
  price: {
    intentKey: 'price',
    label: 'Bahas harga/promo',
    text: 'Untuk harga terbaru saya infokan ya Kak, sekalian saya cek promo yang lagi aktif biar dapat penawaran terbaik.',
  },
  shipping: {
    intentKey: 'shipping',
    label: 'Jelaskan pengiriman',
    text: 'Siap Kak, untuk pengiriman kami bisa bantu estimasi ongkir dan waktu kirim sesuai lokasi Kakak.',
  },
  payment: {
    intentKey: 'payment',
    label: 'Arahkan pembayaran',
    text: 'Kalau sudah cocok, saya bisa bantu kirim link pembayaran sekarang ya Kak.',
  },
  complaint: {
    intentKey: 'complaint',
    label: 'Tangani komplain',
    text: 'Mohon maaf atas kendalanya Kak, saya bantu tindak lanjuti sekarang supaya cepat selesai.',
  },
  handover: {
    intentKey: 'handover',
    label: 'Escalate ke CS',
    text: 'Sebentar ya Kak, saya hubungkan ke tim sales kami biar bisa bantu lebih detail.',
  },
  general: {
    intentKey: 'general',
    label: 'Gali kebutuhan',
    text: 'Boleh saya tahu kebutuhan utama Kakak dulu supaya saya rekomendasikan opsi yang paling cocok?',
  },
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function resolveSuggestionByIntent(intentKey: string): AiSuggestionItem {
  return (
    INTENT_SUGGESTION_LIBRARY[intentKey] ||
    INTENT_SUGGESTION_LIBRARY[inferIntentKeyFromText(intentKey)] ||
    INTENT_SUGGESTION_LIBRARY.general
  )
}

function buildAiSuggestions(
  messages: UiMessage[],
  bannerIntent?: string | null,
): AiSuggestionItem[] {
  const intentKeys: string[] = []
  const recentCustomerMessages = messages
    .filter((message) => message.from === 'customer')
    .slice(-5)
    .reverse()

  for (const message of recentCustomerMessages) {
    const inferredIntent = inferIntentKeyFromText(
      `${message.intent || ''} ${message.text || ''}`,
    )
    if (!intentKeys.includes(inferredIntent)) intentKeys.push(inferredIntent)
  }

  const bannerIntentKey = inferIntentKeyFromText(bannerIntent || '')
  if (bannerIntentKey !== 'general' && !intentKeys.includes(bannerIntentKey)) {
    intentKeys.unshift(bannerIntentKey)
  }

  return intentKeys.map(resolveSuggestionByIntent).slice(0, 4)
}

function formatCurrencyIdr(value?: number | null): string {
  const amount = Number(value || 0)
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatCurrencyIdrCompact(value?: number | null): string {
  const amount = Number(value || 0)
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount)
}

function normalizeContactDetail(raw: any): ApiContactDetail | null {
  if (!raw || typeof raw !== 'object') return null
  return {
    ai_summary: {
      text:
        raw.ai_summary?.text ||
        raw.payload?.ai_summary?.text ||
        raw.results?.ai_summary?.text ||
        '',
    },
    live_signals: {
      sentiment: raw.live_signals?.sentiment || raw.payload?.live_signals?.sentiment,
      intent: raw.live_signals?.intent || raw.payload?.live_signals?.intent,
      buying_stage: raw.live_signals?.buying_stage || raw.payload?.live_signals?.buying_stage,
      churn_risk: raw.live_signals?.churn_risk || raw.payload?.live_signals?.churn_risk,
    },
    customer: {
      vip: Boolean(raw.customer?.vip || raw.payload?.customer?.vip),
      repeat_orders: toNumber(raw.customer?.repeat_orders || raw.payload?.customer?.repeat_orders),
      lifetime_value: toNumber(raw.customer?.lifetime_value || raw.payload?.customer?.lifetime_value),
      city: toText(raw.customer?.city || raw.payload?.customer?.city),
      timezone_label: toText(raw.customer?.timezone_label || raw.payload?.customer?.timezone_label),
    },
  }
}

function normalizeOpenCart(raw: any): OpenCartDetail | null {
  const source = raw?.payload || raw?.results || raw
  if (!source || typeof source !== 'object') return null
  const items = Array.isArray(source.items)
    ? source.items.map((item: any, index: number) => ({
        id: toText(item?.id) || `item-${index}`,
        productName: toText(item?.product_name || item?.name) || 'Product',
        quantity: toNumber(item?.quantity, 1),
        lineTotal: toNumber(item?.line_total || item?.total),
      }))
    : []
  return {
    id: toText(source.id),
    items,
    shippingFee: toNumber(source.shipping_fee),
    shippingArea: toText(source.shipping_area),
    grandTotal: toNumber(source.grand_total || source.total),
    paymentMethod: toText(source.payment_method),
  }
}

function toConfidenceLabel(value?: number | null): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '-'
  return `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`
}

function resolveSignalTone(tone?: ContactDetailSignalTone): string {
  switch (tone) {
    case 'positive':
      return 'text-emerald-600'
    case 'warning':
      return 'text-amber-600'
    case 'critical':
      return 'text-rose-600'
    default:
      return 'text-slate-600'
  }
}

function resolveConfidenceTone(value?: number | null): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return 'text-slate-600'
  if (value >= 0.8) return 'text-emerald-600'
  if (value >= 0.5) return 'text-amber-600'
  return 'text-rose-600'
}

function resolveConfidenceBadgeClass(value?: number | null): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return 'border-slate-200 bg-slate-50 text-slate-600'
  if (value >= 0.8) return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  if (value >= 0.5) return 'border-amber-200 bg-amber-50 text-amber-700'
  return 'border-rose-200 bg-rose-50 text-rose-700'
}

function StatusPill({ status }: { status: ChatStatus }) {
  const map: Record<ChatStatus, { label: string; icon: ReactNode; className: string }> = {
    ai: {
      label: 'AI',
      icon: <Bot size={12} />,
      className: 'border-violet-200 bg-violet-50 text-violet-700',
    },
    human: {
      label: 'Human',
      icon: <User size={12} />,
      className: 'border-sky-200 bg-sky-50 text-sky-700',
    },
    handover: {
      label: 'Handover',
      icon: <AlertCircle size={12} />,
      className: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    done: {
      label: 'Done',
      icon: <MessageCircle size={12} />,
      className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
  }
  const item = map[status]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold', item.className)}>
      {item.icon}
      {item.label}
    </span>
  )
}

function ProviderFilterButton({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-medium transition',
        active
          ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
      )}
    >
      {label}
    </button>
  )
}

function PanelLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
      <span className="text-slate-400">{icon}</span>
      <span>{children}</span>
    </div>
  )
}

function SignalRow({
  label,
  value,
  tone,
  isLast = false,
}: {
  label: string
  value: string
  tone: string
  isLast?: boolean
}) {
  return (
    <div className={cn('flex items-center justify-between gap-3 py-2 text-xs', !isLast && 'border-b border-slate-100')}>
      <span className="text-slate-500">{label}</span>
      <span className={cn('font-medium', tone)}>{value || '-'}</span>
    </div>
  )
}

function ChatPage() {
  const navigate = useNavigate()
  const search = Route.useSearch()
  const [rows, setRows] = useState<ApiConversation[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [loadingContactDetail, setLoadingContactDetail] = useState(false)
  const [assigneeType, setAssigneeType] = useState<'all' | 'unassigned' | 'assigned' | 'resolved'>('all')
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(
    search.conversation_id || null,
  )
  const [messageMap, setMessageMap] = useState<Record<string, UiMessage[]>>({})
  const [contactDetailMap, setContactDetailMap] = useState<Record<string, ApiContactDetail | null>>({})
  const [openCartMap, setOpenCartMap] = useState<Record<string, OpenCartDetail | null>>({})
  const [panelOpen, setPanelOpen] = useState(true)
  const [aiMode, setAiMode] = useState(false)
  const [resolvingConversation, setResolvingConversation] = useState(false)
  const [draft, setDraft] = useState('')
  const [sendingDraft, setSendingDraft] = useState(false)
  const [uploadingAttachment, setUploadingAttachment] = useState(false)
  const [sendingPaymentLink, setSendingPaymentLink] = useState(false)
  const [failedDraft, setFailedDraft] = useState<string | null>(null)
  const [chatRefreshToken, setChatRefreshToken] = useState(0)
  const [activityEventMap, setActivityEventMap] = useState<Record<string, ChatActivityEvent[]>>({})
  const [localOutgoingMap, setLocalOutgoingMap] = useState<Record<string, LocalOutgoingMessage[]>>({})
  const selectedConversationIdRef = useRef<string | null>(selectedConversationId)

  useEffect(() => {
    selectedConversationIdRef.current = selectedConversationId
  }, [selectedConversationId])

  const markConversationReadLocally = useCallback((conversationId: string | null) => {
    if (!conversationId) return
    setRows((current) => markConversationReadLocallyInRows(current, conversationId))
    setMessageMap((current) => {
      const messages = current[conversationId]
      if (!messages || messages.length === 0) return current
      return {
        ...current,
        [conversationId]: markUiIncomingMessagesRead(messages),
      }
    })
    void conversations.markRead(conversationId).catch((error) => {
      console.warn('Failed to persist conversation read state:', error)
    })
  }, [])

  const loadConversations = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await conversations.list()
      const rawRows =
        response?.data ||
        response?.payload ||
        response?.results?.data ||
        response?.results?.conversations ||
        response ||
        []
      const normalized = (Array.isArray(rawRows) ? rawRows : [])
        .map(normalizeConversation)
        .filter(Boolean) as ApiConversation[]
      setRows(normalized)
      setSelectedConversationId((current) => current || search.conversation_id || normalized[0]?.id || null)
    } catch (error) {
      console.error('Failed to load conversations:', error)
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [search.conversation_id])

  useEffect(() => {
    void loadConversations()
  }, [loadConversations])

  useEffect(() => {
    if (search.conversation_id && search.conversation_id !== selectedConversationId) {
      setSelectedConversationId(search.conversation_id)
      markConversationReadLocally(search.conversation_id)
    }
  }, [markConversationReadLocally, search.conversation_id, selectedConversationId])

  useEffect(() => {
    markConversationReadLocally(selectedConversationId)
  }, [markConversationReadLocally, selectedConversationId])

  const uiConversations = useMemo(
    () => rows.map((row) => {
      const ui = toUiConversation(row)
      if (!ui) return null
      return {
        ...ui,
        pinned: isPinned(ui.id),
      }
    }).filter(Boolean) as UiConversation[],
    [rows],
  )

  const conversationUiOverrides = useMemo(() => {
    const overrides: Record<string, { preview: string; time: string; timestamp: number; hasPendingLocal: boolean; hasFailedLocal: boolean }> = {}

    Object.entries(localOutgoingMap).forEach(([conversationId, items]) => {
      if (!items || items.length === 0) return
      const sorted = [...items].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      )
      const latest = sorted[sorted.length - 1]
      if (!latest) return
      overrides[conversationId] = {
        preview:
          latest.status === 'failed'
            ? `(Gagal terkirim) ${latest.message}`
            : `(Mengirim...) ${latest.message}`,
        time: formatRelativeChatTime(latest.created_at),
        timestamp: new Date(latest.created_at).getTime(),
        hasPendingLocal: sorted.some((item) => item.status === 'sending'),
        hasFailedLocal: sorted.some((item) => item.status === 'failed'),
      }
    })

    return overrides
  }, [localOutgoingMap])

  const enhancedUiConversations = useMemo(
    () => uiConversations.map((row) => {
      const override = conversationUiOverrides[row.id]
      if (!override) return row
      return {
        ...row,
        preview: override.preview,
        time: override.time,
        source: 'local' as const,
      }
    }),
    [conversationUiOverrides, uiConversations],
  )

  const filteredUiConversations = useMemo(() => {
    const byAssignee = enhancedUiConversations.filter((row) => {
      const raw = rows.find((item) => item.id === row.id)
      if (assigneeType === 'resolved') return row.status === 'done'
      if (assigneeType === 'assigned') return !!raw?.meta?.assignee && row.status !== 'done'
      if (assigneeType === 'unassigned') return !raw?.meta?.assignee && row.status !== 'done'
      return true
    })

    const providerFiltered = byAssignee.filter((row) =>
      matchesWhatsappProviderSelection(row.provider, search.provider || 'all'),
    )

    return sortConversationsWithPinned(
      providerFiltered.map((row) => ({
        ...row,
        timestamp: new Date(
          conversationUiOverrides[row.id]?.timestamp || rows.find((item) => item.id === row.id)?.updated_at || rows.find((item) => item.id === row.id)?.timestamp || Date.now(),
        ),
      })),
    ).map(({ timestamp: _timestamp, ...row }) => row)
  }, [assigneeType, conversationUiOverrides, enhancedUiConversations, rows, search.provider])

  const selectedUiConversation = useMemo(
    () => filteredUiConversations.find((row) => row.id === selectedConversationId) ||
      enhancedUiConversations.find((row) => row.id === selectedConversationId) ||
      null,
    [enhancedUiConversations, filteredUiConversations, selectedConversationId],
  )

  const selectedConversation = useMemo(
    () => rows.find((row) => row.id === selectedConversationId) || null,
    [rows, selectedConversationId],
  )

  const selectedMessages = messageMap[selectedConversationId || ''] || []
  const selectedLocalOutgoing = selectedConversationId ? localOutgoingMap[selectedConversationId] || [] : []
  const selectedMergedMessages = useMemo(() => {
    const merged = [
      ...selectedMessages,
      ...selectedLocalOutgoing.map((item) => ({
        id: item.id,
        from: 'ai' as const,
        kind: 'text' as const,
        contentType: 'text',
        text: item.message,
        createdAt: item.created_at,
        time: formatRelativeChatTime(item.created_at),
        status: item.status,
        intent: inferIntentKeyFromText(item.message),
        confidence: null,
        source: 'local' as const,
      })),
    ]
    return merged.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }, [selectedLocalOutgoing, selectedMessages])
  const selectedActivityEvents = selectedConversationId ? activityEventMap[selectedConversationId] || [] : []
  const selectedLastMergedMessage = useMemo(
    () => selectedMergedMessages[selectedMergedMessages.length - 1] || null,
    [selectedMergedMessages],
  )
  const selectedDerivedIntent = useMemo(
    () => selectedLastMergedMessage?.intent || selectedUiConversation?.aiAnalytics?.intent || 'general',
    [selectedLastMergedMessage?.intent, selectedUiConversation?.aiAnalytics?.intent],
  )
  const selectedDerivedPreview = useMemo(() => {
    if (!selectedLastMergedMessage?.text) return selectedUiConversation?.preview || 'Belum ada pesan'
    if (selectedLastMergedMessage.source === 'local' && selectedLastMergedMessage.status === 'failed') {
      return `(Gagal terkirim) ${selectedLastMergedMessage.text}`
    }
    if (selectedLastMergedMessage.source === 'local' && selectedLastMergedMessage.status === 'sending') {
      return `(Mengirim...) ${selectedLastMergedMessage.text}`
    }
    return selectedLastMergedMessage.text
  }, [selectedLastMergedMessage, selectedUiConversation?.preview])
  const aiSuggestions = useMemo(
    () => buildAiSuggestions(selectedMergedMessages, selectedDerivedIntent),
    [selectedDerivedIntent, selectedMergedMessages],
  )
  const selectedContactDetail = selectedConversationId ? contactDetailMap[selectedConversationId] : null
  const selectedOpenCart = selectedConversationId ? openCartMap[selectedConversationId] : null
  const selectedAiAnalytics = useMemo<UiAiAnalytics | null>(() => {
    if (!selectedUiConversation?.aiAnalytics) return null
    return {
      ...selectedUiConversation.aiAnalytics,
      intent: selectedDerivedIntent,
      source: selectedLastMergedMessage?.source || selectedUiConversation.aiAnalytics.source,
    }
  }, [selectedDerivedIntent, selectedLastMergedMessage?.source, selectedUiConversation?.aiAnalytics])
  const workflowSummary = useMemo(() => {
    if (!selectedAiAnalytics) {
      return {
        title: 'Workflow belum teridentifikasi',
        detail: 'Belum ada nama workflow dari backend. Workspace masih memakai inferensi ringan dari pesan terbaru.',
        sourceLabel: 'Derived locally',
      }
    }
    const workflowName = selectedAiAnalytics.workflowName || selectedAiAnalytics.workflowId || null
    return {
      title: workflowName || 'Workflow inferred from inbox context',
      detail: selectedAiAnalytics.intent
        ? `Intent utama saat ini: ${selectedAiAnalytics.intent}.`
        : 'Intent utama belum bisa dipastikan dari payload backend.',
      sourceLabel: selectedAiAnalytics.workflowName || selectedAiAnalytics.workflowId ? 'Backend workflow' : 'Derived locally',
    }
  }, [selectedAiAnalytics])
  const ragSummary = useMemo(() => {
    if (!selectedAiAnalytics) {
      return {
        label: 'RAG belum tersedia',
        detail: 'Belum ada payload retrieval yang bisa ditampilkan di workspace ini.',
      }
    }
    if (selectedAiAnalytics.ragLabel || selectedAiAnalytics.ragIntent) {
      return {
        label: selectedAiAnalytics.ragLabel || selectedAiAnalytics.ragIntent || 'RAG active',
        detail: selectedAiAnalytics.ragIntent
          ? `Context retrieval mengarah ke ${selectedAiAnalytics.ragIntent}.`
          : 'RAG context tersedia dari analytics backend.',
      }
    }
    return {
      label: 'RAG not attached',
      detail: 'Belum ada retrieval context dari backend; suggestion masih bertumpu pada thread dan signal lokal.',
    }
  }, [selectedAiAnalytics])
  const opsInsights = useMemo(() => {
    const insights: string[] = []
    if (selectedMergedMessages.length > 0) {
      insights.push(`${selectedMergedMessages.length} pesan aktif dipakai untuk suggestion layer.`)
    }
    if (selectedLocalOutgoing.some((item) => item.status === 'sending')) {
      insights.push('Ada reply lokal yang masih berstatus sending di workspace ini.')
    }
    if (selectedLocalOutgoing.some((item) => item.status === 'failed')) {
      insights.push('Ada draft/reply lokal yang gagal dan menunggu retry.')
    }
    if (selectedContactDetail?.live_signals?.churn_risk?.value) {
      insights.push(`Churn risk terdeteksi: ${selectedContactDetail.live_signals.churn_risk.value}.`)
    }
    if (selectedOpenCart?.id) {
      insights.push(`Open cart aktif dengan total ${formatCurrencyIdr(selectedOpenCart.grandTotal)}.`)
    }
    if (insights.length === 0) {
      insights.push('Belum ada insight operasional tambahan dari backend; workspace memakai fallback lokal.')
    }
    return insights.slice(0, 4)
  }, [selectedContactDetail?.live_signals?.churn_risk?.value, selectedLocalOutgoing, selectedMergedMessages.length, selectedOpenCart])
  const activeAiBanner = useMemo<ResolvedAiBanner | null>(() => {
    if (!selectedAiAnalytics || !selectedUiConversation) return null
    if (selectedUiConversation.status !== 'ai' && !aiMode) return null
    return {
      analytics: selectedAiAnalytics,
    }
  }, [aiMode, selectedAiAnalytics, selectedUiConversation])

  useEffect(() => {
    if (!selectedConversationId) return
    if (messageMap[selectedConversationId]) return

    let mounted = true
    ;(async () => {
      setLoadingMessages(true)
      try {
        const response: any = await conversations.getMessages(selectedConversationId)
        const rawMessages = response?.results?.messages || response?.payload || response || []
        if (!mounted) return
        const normalizedMessages = toUiMessages(Array.isArray(rawMessages) ? rawMessages : [])
        setMessageMap((prev) => ({
          ...prev,
          [selectedConversationId]: markUiIncomingMessagesRead(normalizedMessages),
        }))
        markConversationReadLocally(selectedConversationId)
      } catch (error) {
        console.error('Failed to load inbox messages:', error)
      } finally {
        if (mounted) setLoadingMessages(false)
      }
    })()

    return () => {
      mounted = false
    }
  }, [markConversationReadLocally, messageMap, selectedConversationId])

  useEffect(() => {
    if (!selectedConversationId) return
    if (selectedConversationId in contactDetailMap) return

    let mounted = true
    ;(async () => {
      setLoadingContactDetail(true)
      try {
        const [detailResponse, cartResponse] = await Promise.allSettled([
          conversations.getContactDetail(selectedConversationId),
          orders.getOpenCart(selectedConversationId),
        ])
        if (!mounted) return
        setContactDetailMap((prev) => ({
          ...prev,
          [selectedConversationId]:
            detailResponse.status === 'fulfilled'
              ? normalizeContactDetail(detailResponse.value)
              : null,
        }))
        setOpenCartMap((prev) => ({
          ...prev,
          [selectedConversationId]:
            cartResponse.status === 'fulfilled'
              ? normalizeOpenCart(cartResponse.value)
              : null,
        }))
      } catch (error) {
        console.error('Failed to load contact detail:', error)
      } finally {
        if (mounted) setLoadingContactDetail(false)
      }
    })()

    return () => {
      mounted = false
    }
  }, [contactDetailMap, openCartMap, selectedConversationId])

  const handleSelectConversation = useCallback(
    (convo: ApiConversation | null) => {
      const nextId = convo?.id || null
      setSelectedConversationId(nextId)
      markConversationReadLocally(nextId)
      navigate({
        to: '/chat',
        search: (prev) => ({
          ...prev,
          conversation_id: nextId || undefined,
          provider: search.provider || 'all',
        }),
        replace: true,
      })
    },
    [markConversationReadLocally, navigate, search.provider],
  )

  const appendActivityEvent = useCallback((conversationId: string, event: Omit<ChatActivityEvent, 'id' | 'created_at'>) => {
    setActivityEventMap((current) => ({
      ...current,
      [conversationId]: [
        ...(current[conversationId] || []),
        {
          id: `${conversationId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          created_at: new Date().toISOString(),
          ...event,
        },
      ],
    }))
  }, [])

  useEffect(() => {
    connectSocket()
    if (selectedConversationId) {
      joinConversation(selectedConversationId)
    }

    const unsubscribeMessage = onMessageCreated((payload) => {
      const conversationId = String(payload?.conversation_id || payload?.conversation?.id || payload?.conversationId || '')
      if (!conversationId) return

      const uiMessage = socketEventToUiMessage(payload, conversationId)
      setMessageMap((current) => ({
        ...current,
        [conversationId]: dedupeUiMessages([
          ...(current[conversationId] || []),
          uiMessage,
        ]).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
      }))
      if (selectedConversationIdRef.current === conversationId && uiMessage.from === 'customer') {
        markConversationReadLocally(conversationId)
      }
      setLocalOutgoingMap((current) => ({
        ...current,
        [conversationId]: reconcileOptimisticList(
          (current[conversationId] || []).map((item) => ({
            ...item,
            source: 'local',
            message_type: 'outgoing',
            content: item.message,
          })),
          {
            message: uiMessage.text,
            content: uiMessage.text,
            message_type: 'outgoing',
          },
        ).map(({ source: _source, message_type: _messageType, content: _content, ...item }) => item),
      }))

      setRows((current) => current.map((row) => {
        if (String(row.id) !== conversationId) return row
        const isSelected = selectedConversationIdRef.current === conversationId
        const nextUnread = uiMessage.from === 'customer' && !isSelected
          ? Number(row.unread_count || 0) + 1
          : 0
        return {
          ...row,
          unread_count: nextUnread,
          updated_at: uiMessage.createdAt,
          timestamp: new Date(uiMessage.createdAt).getTime(),
          last_message: {
            ...(row.last_message || {}),
            content: uiMessage.text,
            message: uiMessage.text,
            content_type: uiMessage.contentType,
          },
          additional_attributes: isSelected
            ? {
                ...(row.additional_attributes || {}),
                read_locally_at: new Date().toISOString(),
              }
            : row.additional_attributes,
        }
      }))
    })

    const unsubscribeSuggestion = onAISuggestion((payload) => {
      const conversationId = resolveSocketConversationId(payload)
      const suggestion = resolveSocketSuggestion(payload)
      if (!suggestion) return
      if (conversationId && selectedConversationId && conversationId !== selectedConversationId) return
      setDraft((current) => current || suggestion)
      if (selectedConversationId) {
        appendActivityEvent(selectedConversationId, {
          label: 'AI suggestion received from realtime channel.',
          tone: 'ai',
          kind: 'success',
          subtype: 'ai-suggestion',
        })
      }
    })

    const unsubscribeRead = onConversationRead((payload) => {
      const conversationId = resolveSocketConversationId(payload)
      if (!conversationId) return
      setRows((current) => markConversationReadLocallyInRows(current, conversationId))
      setMessageMap((current) => {
        const messages = current[conversationId]
        if (!messages || messages.length === 0) return current
        return {
          ...current,
          [conversationId]: markUiIncomingMessagesRead(messages),
        }
      })
    })

    return () => {
      if (selectedConversationId) {
        leaveConversation(selectedConversationId)
      }
      unsubscribeMessage?.()
      unsubscribeSuggestion?.()
      unsubscribeRead?.()
    }
  }, [appendActivityEvent, markConversationReadLocally, selectedConversationId])

  const handleTakeoverConversation = useCallback(() => {
    if (!selectedConversationId) return
    setAiMode(false)
    setRows((current) =>
      current.map((row) =>
        row.id === selectedConversationId
          ? {
              ...row,
              meta: {
                ...row.meta,
                assignee: row.meta?.assignee || { id: 'local-cs', name: 'CS Team' },
              },
              status: row.status === 'resolved' ? row.status : 'open',
            }
          : row,
      ),
    )
    appendActivityEvent(selectedConversationId, {
      label: 'Conversation taken over by CS Team.',
      tone: 'human',
      kind: 'success',
    })
  }, [appendActivityEvent, selectedConversationId])

  const handleResolveConversation = useCallback(async () => {
    if (!selectedConversationId || resolvingConversation) return
    setResolvingConversation(true)
    try {
      setRows((current) =>
        current.map((row) =>
          row.id === selectedConversationId ? { ...row, status: 'resolved' } : row,
        ),
      )
      appendActivityEvent(selectedConversationId, {
        label: 'Conversation resolved from inbox workspace.',
        tone: 'done',
        kind: 'success',
      })
    } finally {
      setResolvingConversation(false)
    }
  }, [appendActivityEvent, resolvingConversation, selectedConversationId])

  const handleSendDraft = useCallback(async () => {
    if (!selectedConversationId || !draft.trim() || sendingDraft) return
    const outgoingDraft = draft
    const isRetryAttempt = failedDraft === outgoingDraft
    const localMessageId = isRetryAttempt
      ? selectedLocalOutgoing.find((item) => item.message === outgoingDraft && item.status === 'failed')?.id || `local-${Date.now()}`
      : `local-${Date.now()}`

    setSendingDraft(true)
    setFailedDraft(null)
    setLocalOutgoingMap((current) => {
      const existing = current[selectedConversationId] || []
      const withoutRetryTarget = existing.filter((item) => item.id !== localMessageId)
      return {
        ...current,
        [selectedConversationId]: [
          ...withoutRetryTarget,
          {
            id: localMessageId,
            conversationId: selectedConversationId,
            message: outgoingDraft,
            created_at: new Date().toISOString(),
            status: 'sending',
          },
        ],
      }
    })
    appendActivityEvent(selectedConversationId, {
      label: isRetryAttempt
        ? 'Retrying failed reply from inbox composer...'
        : 'Sending reply from inbox composer...',
      tone: aiMode ? 'ai' : 'human',
      kind: 'pending',
      subtype: 'message',
    })
    try {
      await conversations.sendMessage(selectedConversationId, {
        content: outgoingDraft,
        message_type: 'outgoing',
      })
      setLocalOutgoingMap((current) => ({
        ...current,
        [selectedConversationId]: (current[selectedConversationId] || []).filter((item) => item.id !== localMessageId),
      }))
      appendActivityEvent(selectedConversationId, {
        label: 'Reply sent from inbox composer.',
        tone: aiMode ? 'ai' : 'human',
        kind: 'success',
        subtype: 'message',
      })
      emitMessageCreated({
        id: `socket-${localMessageId}`,
        conversation_id: selectedConversationId,
        message_type: 'outgoing',
        content_type: 'text',
        content: outgoingDraft,
        message: outgoingDraft,
        created_at: new Date().toISOString(),
        status: 'delivered',
        conversation: { id: selectedConversationId },
      })
      setDraft('')
      setFailedDraft(null)
      setChatRefreshToken((current) => current + 1)
    } catch (error) {
      console.error('Failed to send route-level draft:', error)
      setFailedDraft(outgoingDraft)
      setLocalOutgoingMap((current) => ({
        ...current,
        [selectedConversationId]: (current[selectedConversationId] || []).map((item) =>
          item.id === localMessageId
            ? { ...item, status: 'failed' }
            : item,
        ),
      }))
      appendActivityEvent(selectedConversationId, {
        label: 'Reply failed to send. Please retry.',
        tone: 'handover',
        kind: 'warning',
        subtype: 'message',
      })
    } finally {
      setSendingDraft(false)
    }
  }, [aiMode, appendActivityEvent, draft, failedDraft, selectedConversationId, selectedLocalOutgoing, sendingDraft])

  const handleAttachmentButtonClick = useCallback(() => {
    if (selectedConversationId) {
      appendActivityEvent(selectedConversationId, {
        label: 'Attachment selected from composer rail.',
        tone: 'human',
        kind: 'pending',
        subtype: 'attachment',
      })
    }
    setUploadingAttachment(true)
    window.setTimeout(() => {
      setUploadingAttachment(false)
      if (selectedConversationId) {
        appendActivityEvent(selectedConversationId, {
          label: 'Attachment ready to be sent from composer rail.',
          tone: 'human',
          kind: 'success',
          subtype: 'attachment',
        })
      }
    }, 600)
  }, [appendActivityEvent, selectedConversationId])

  const handleInvoiceButtonClick = useCallback(() => {
    if (selectedConversationId) {
      appendActivityEvent(selectedConversationId, {
        label: 'Generating invoice link for this conversation...',
        tone: 'handover',
        kind: 'pending',
        subtype: 'invoice',
      })
    }
    setSendingPaymentLink(true)
    window.setTimeout(() => {
      setSendingPaymentLink(false)
      if (selectedConversationId) {
        appendActivityEvent(selectedConversationId, {
          label: 'Invoice link prepared and inserted into workflow.',
          tone: 'handover',
          kind: 'success',
          subtype: 'invoice',
        })
      }
    }, 700)
  }, [appendActivityEvent, selectedConversationId])

  const handleTemplateButtonClick = useCallback(() => {
    if (selectedConversationId) {
      appendActivityEvent(selectedConversationId, {
        label: 'Template follow-up selected from suggestion rail.',
        tone: 'ai',
        kind: 'pending',
        subtype: 'template',
      })
    }
    setDraft((current) => current || 'Halo Kak, saya kirim template follow-up ya.')
    if (selectedConversationId) {
      window.setTimeout(() => {
        appendActivityEvent(selectedConversationId, {
          label: 'Template follow-up inserted into composer.',
          tone: 'ai',
          kind: 'success',
          subtype: 'template',
        })
      }, 80)
    }
  }, [appendActivityEvent, selectedConversationId])

  const provider = search.provider || 'all'
  const detailBadges = {
    vip: selectedContactDetail?.customer?.vip || false,
    repeat_orders: selectedContactDetail?.customer?.repeat_orders || 0,
    lifetime_value: selectedContactDetail?.customer?.lifetime_value || 0,
  }
  const backendNotes: string[] = []
  if (!selectedContactDetail?.ai_summary?.text) backendNotes.push('AI summary endpoint belum mengembalikan teks lengkap.')
  if (!selectedOpenCart?.id) backendNotes.push('Open cart belum tersedia atau endpoint belum siap.')

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden bg-[var(--ocm-bg)]">
      <ConversationList
        conversations={filteredUiConversations.map((row) => ({
          id: row.id,
          inbox_id: row.inboxId || '',
          meta: {
            sender: {
              name: row.name,
              email: row.phone.includes('@') ? row.phone : undefined,
              phone_number: row.phone,
            },
            assignee: row.handler ? { name: row.handler } : undefined,
          },
          status:
            row.status === 'done'
              ? 'resolved'
              : row.status === 'handover'
                ? 'pending'
                : 'open',
          channel_type: 'whatsapp',
          unread_count: row.unread,
          timestamp: conversationUiOverrides[row.id]?.timestamp || Date.now(),
          additional_attributes: {
            preview: row.preview,
            time_label: row.time,
            provider: row.provider || 'unknown',
            vip: selectedConversationId === row.id ? detailBadges.vip : false,
            has_pending_local: conversationUiOverrides[row.id]?.hasPendingLocal || false,
            has_failed_local: conversationUiOverrides[row.id]?.hasFailedLocal || false,
          },
        })) as any}
        selectedConversation={selectedUiConversation ? ({
          id: selectedUiConversation.id,
          inbox_id: selectedUiConversation.inboxId || '',
          meta: { sender: { name: selectedUiConversation.name, phone_number: selectedUiConversation.phone } },
          status: selectedUiConversation.status === 'done' ? 'resolved' : selectedUiConversation.status === 'handover' ? 'pending' : 'open',
          channel_type: 'whatsapp',
          unread_count: selectedUiConversation.unread,
          timestamp: conversationUiOverrides[selectedUiConversation.id]?.timestamp || Date.now(),
          additional_attributes: {
            preview: selectedUiConversation.preview,
            time_label: selectedUiConversation.time,
            provider: selectedUiConversation.provider || 'unknown',
            vip: detailBadges.vip,
            has_pending_local: conversationUiOverrides[selectedUiConversation.id]?.hasPendingLocal || false,
            has_failed_local: conversationUiOverrides[selectedUiConversation.id]?.hasFailedLocal || false,
          },
        } as any) : null}
        onSelectConversation={handleSelectConversation as any}
        loading={loading}
        assigneeType={assigneeType}
        onAssigneeTypeChange={setAssigneeType}
        title="Inbox"
      />

      <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
        <div className="border-b border-[var(--ocm-line)] bg-white px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-slate-900">Inbox</p>
              <p className="text-sm text-slate-500">
                Conversation workspace dengan filter provider, AI context, dan quick suggestions.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                <Filter size={14} />
                Provider filter
              </div>
              <ProviderFilterButton
                active={provider === 'all'}
                label="All"
                onClick={() =>
                  navigate({
                    to: '/chat',
                    search: (prev) => ({ ...prev, provider: 'all' }),
                    replace: true,
                  })
                }
              />
              <ProviderFilterButton
                active={provider === 'official'}
                label="Official"
                onClick={() =>
                  navigate({
                    to: '/chat',
                    search: (prev) => ({ ...prev, provider: 'official' }),
                    replace: true,
                  })
                }
              />
              <ProviderFilterButton
                active={provider === 'baileys'}
                label="Baileys"
                onClick={() =>
                  navigate({
                    to: '/chat',
                    search: (prev) => ({ ...prev, provider: 'baileys' }),
                    replace: true,
                  })
                }
              />
              {selectedUiConversation ? (
                <button
                  type="button"
                  onClick={() => setPanelOpen((current) => !current)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  {panelOpen ? 'Hide panel' : 'Show panel'}
                </button>
              ) : null}
            </div>
          </div>

          {selectedUiConversation ? (
            <div className="mt-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div className="flex min-w-0 items-start gap-3">
                <OpenCrmAvatar
                  name={selectedUiConversation.name}
                  size={44}
                  online={selectedUiConversation.online}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {selectedUiConversation.name}
                    </p>
                    <StatusPill status={selectedUiConversation.status} />
                    {detailBadges.vip ? (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700">
                        VIP
                      </span>
                    ) : null}
                    {selectedUiConversation.provider ? (
                      <span className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-slate-500">
                        {selectedUiConversation.provider}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedUiConversation.phone} • Handler: {selectedUiConversation.handler}
                    {selectedContactDetail?.customer?.city ? ` • ${selectedContactDetail.customer.city}` : ''}
                    {selectedContactDetail?.customer?.timezone_label ? ` • ${selectedContactDetail.customer.timezone_label}` : ''}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-700">
                    {selectedDerivedPreview}
                  </p>
                </div>
              </div>

              <div className="flex min-w-[260px] flex-col gap-2">
                <div className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-xs font-semibold text-violet-700">
                      <Sparkles size={12} />
                      AI Intent
                    </div>
                    <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-semibold', resolveConfidenceBadgeClass(selectedAiAnalytics?.confidence))}>
                      {toConfidenceLabel(selectedAiAnalytics?.confidence)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-violet-900">
                    {selectedDerivedIntent || 'general'}
                  </p>
                  <p className="mt-1 text-[11px] text-violet-700/80">
                    {workflowSummary.title}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                    <div className="font-semibold text-slate-700">Repeat</div>
                    <div className="mt-1 text-sm text-slate-900">×{detailBadges.repeat_orders}</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                    <div className="font-semibold text-slate-700">Lifetime</div>
                    <div className="mt-1 text-sm text-slate-900">{formatCurrencyIdrCompact(detailBadges.lifetime_value)}</div>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                  {loadingMessages ? (
                    <span className="inline-flex items-center gap-1">
                      <Loader2 size={12} className="animate-spin" />
                      Loading message context...
                    </span>
                  ) : (
                    <div className="space-y-1">
                      <div>{selectedMergedMessages.length} pesan dipakai untuk AI suggestion layer.</div>
                      <div className="text-[11px] text-slate-400">RAG: {ragSummary.label}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {selectedUiConversation ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAiMode((current) => {
                      const next = !current
                      if (selectedConversationId) {
                        appendActivityEvent(selectedConversationId, {
                          label: next ? 'AI mode enabled for this workspace.' : 'AI mode disabled for this workspace.',
                          tone: next ? 'ai' : 'human',
                          kind: 'toggle',
                        })
                      }
                      return next
                    })
                  }}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition',
                    aiMode
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
                  )}
                >
                  <Sparkles size={12} />
                  AI Mode
                </button>
                <button
                  type="button"
                  onClick={handleTakeoverConversation}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  <User size={12} />
                  Takeover
                </button>
                <button
                  type="button"
                  title="Mark as Resolved"
                  onClick={() => void handleResolveConversation()}
                  disabled={resolvingConversation || selectedUiConversation.status === 'done'}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition',
                    resolvingConversation || selectedUiConversation.status === 'done'
                      ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                  )}
                >
                  {resolvingConversation ? <Loader2 size={12} className="animate-spin" /> : <MessageCircle size={12} />}
                  Resolve
                </button>
              </div>
              <div className="text-[11px] text-slate-500">
                {selectedUiConversation.status === 'done'
                  ? 'Conversation sudah ditandai selesai.'
                  : aiMode
                    ? 'AI handling enabled for this workspace view.'
                    : 'Human-assisted workspace mode.'}
              </div>
            </div>
          ) : null}

          {selectedUiConversation && aiSuggestions.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {aiSuggestions.map((item) => (
                <button
                  key={`${item.intentKey}-${item.label}`}
                  type="button"
                  onClick={() => {
                    setDraft(item.text)
                    if (selectedConversationId) {
                      appendActivityEvent(selectedConversationId, {
                        label: `AI suggestion selected for drafting: ${item.label}.`,
                        tone: 'ai',
                        kind: 'note',
                        subtype: 'ai-suggestion',
                      })
                      emitAISuggestion({
                        conversation_id: selectedConversationId,
                        conversation: { id: selectedConversationId },
                        suggestion: item.text,
                      })
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
                  title={item.text}
                >
                  <Sparkles size={12} />
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {activeAiBanner ? (
          <div className="border-b border-slate-200 bg-violet-50/70 px-6 py-2.5 text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Bot size={13} className="text-violet-600" />
              <span className="truncate">
                AI handling · confidence <b className={resolveConfidenceTone(activeAiBanner.analytics.confidence)}>{toConfidenceLabel(activeAiBanner.analytics.confidence)}</b> · intent <b className="text-slate-900">{activeAiBanner.analytics.intent || '-'}</b>
              </span>
              <div className="hidden flex-1 md:block" />
              <span className="truncate">Workflow: {workflowSummary.title}</span>
              <span>·</span>
              <span className="truncate">RAG: {ragSummary.label}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-400">
              <span>{workflowSummary.sourceLabel}</span>
              <span>•</span>
              <span>{workflowSummary.detail}</span>
            </div>
          </div>
        ) : null}

        <div className="min-h-0 flex flex-1 overflow-hidden">
          <div className="min-w-0 flex flex-1 flex-col overflow-hidden">
            <div className="min-h-0 flex-1 overflow-hidden">
              <ChatWindow
                conversation={selectedConversation ? ({
                  id: selectedConversation.id,
                  meta: {
                    sender: {
                      name: selectedConversation.meta?.sender?.name || 'Pelanggan',
                      email:
                        selectedConversation.meta?.sender?.email ||
                        selectedConversation.meta?.sender?.phone_number,
                    },
                    assignee: selectedConversation.meta?.assignee
                      ? { name: selectedConversation.meta.assignee.name || 'Assigned' }
                      : undefined,
                  },
                  status: selectedConversation.status || 'open',
                  messaging_window_expires_at: undefined,
                  is_within_messaging_window:
                    selectedConversation.status !== 'resolved',
                } as any) : null}
                showHeader={false}
                showComposer={false}
                refreshToken={chatRefreshToken}
                activityEvents={selectedActivityEvents}
                externalMessages={toChatWindowMessages(selectedMergedMessages)}
              />
            </div>

            {selectedConversation ? (
              <>
                {selectedUiConversation?.status === 'done' ? (
                  <div className="bg-yellow-50 px-6 py-2 text-xs text-yellow-800 border-t border-yellow-100 flex justify-center">
                    ⚠️ Conversation resolved. Composer dibatasi sampai conversation diaktifkan lagi.
                  </div>
                ) : null}
                <div className="border-t border-slate-200 px-6 py-3 bg-white">
                  <div className="mb-2 flex items-center gap-1.5 overflow-x-auto">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-slate-500">
                      <Sparkles size={10} className="text-violet-600" />
                      AI Suggest
                    </span>
                    {aiSuggestions.map((item) => (
                      <button
                        type="button"
                        key={`composer-${item.intentKey}-${item.label}`}
                        onClick={() => {
                          setDraft(item.text)
                          if (selectedConversationId) {
                            appendActivityEvent(selectedConversationId, {
                              label: `Quick suggestion inserted into composer: ${item.label}.`,
                              tone: 'ai',
                              kind: 'success',
                              subtype: 'quick-reply',
                            })
                            emitAISuggestion({
                              conversation_id: selectedConversationId,
                              conversation: { id: selectedConversationId },
                              suggestion: item.text,
                            })
                          }
                        }}
                        className="whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500 hover:text-slate-900"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                {failedDraft ? (
                  <div className="border-t border-amber-100 bg-amber-50/80 px-6 py-2 text-[11px] text-amber-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <AlertCircle size={12} />
                        Draft terakhir gagal dikirim. Bisa retry tanpa menulis ulang.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(failedDraft)
                          if (selectedConversationId) {
                            appendActivityEvent(selectedConversationId, {
                              label: 'Failed draft restored into composer for retry.',
                              tone: 'handover',
                              kind: 'success',
                              subtype: 'message',
                            })
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-white px-2 py-1 font-medium text-amber-700 hover:bg-amber-100"
                      >
                        Retry draft
                      </button>
                    </div>
                  </div>
                ) : null}
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    void handleSendDraft()
                  }}
                  className="border-t border-slate-200 px-6 py-3 bg-white"
                >
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
                    <textarea
                      value={draft}
                      onChange={(event) => {
                        setDraft(event.target.value)
                        if (failedDraft && event.target.value !== failedDraft) {
                          setFailedDraft(null)
                        }
                      }}
                      placeholder={
                        aiMode
                          ? 'AI sedang handle, ketik untuk takeover...'
                          : 'Balas sebagai CS, ketik / untuk snippet...'
                      }
                      rows={2}
                      className="w-full resize-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={handleAttachmentButtonClick}
                        disabled={uploadingAttachment}
                        title="Kirim PDF / gambar"
                      >
                        <Paperclip size={13} />
                        {uploadingAttachment ? 'Uploading...' : 'File'}
                      </button>
                      <button
                        type="button"
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs text-slate-600 hover:bg-slate-50"
                        onClick={() => {
                          setDraft((current) => `${current}${current ? '\n' : ''}🙂`)
                          if (selectedConversationId) {
                            appendActivityEvent(selectedConversationId, {
                              label: 'Emoji inserted into draft reply.',
                              tone: 'human',
                              kind: 'note',
                              subtype: 'emoji',
                            })
                          }
                        }}
                        title="Tambahkan emoji"
                      >
                        <Smile size={13} />
                        Emoji
                      </button>
                      <button
                        type="button"
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs text-slate-600 hover:bg-slate-50"
                        onClick={handleTemplateButtonClick}
                      >
                        <Zap size={13} />
                        Template
                      </button>
                      <button
                        type="button"
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={handleInvoiceButtonClick}
                        disabled={sendingPaymentLink}
                        title="Kirim link invoice pembayaran"
                      >
                        <FileText size={13} />
                        {sendingPaymentLink ? 'Mengirim...' : 'Invoice'}
                      </button>
                      <div className="flex-1" />
                      <span className="text-[10px] text-slate-500">{draft.length}/4096</span>
                      <button
                        type="submit"
                        disabled={sendingDraft || !draft.trim() || selectedUiConversation?.status === 'done'}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {sendingDraft ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                        Kirim
                      </button>
                    </div>
                  </div>
                </form>
              </>
            ) : null}
          </div>

          {panelOpen && selectedUiConversation ? (
            <aside className="hidden min-h-0 w-[336px] min-w-[320px] flex-col border-l border-slate-200 bg-slate-50 xl:flex">
              <div className="border-b border-slate-200 px-5 py-4 text-center bg-white">
                <div className="mx-auto w-fit">
                  <OpenCrmAvatar
                    name={selectedUiConversation.name}
                    size={64}
                    online={selectedUiConversation.online}
                  />
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">{selectedUiConversation.name}</p>
                <p className="text-xs text-slate-500">{selectedUiConversation.phone}</p>
                <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
                  {detailBadges.vip ? <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700">VIP</span> : null}
                  <span className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600">Repeat ×{detailBadges.repeat_orders}</span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">Lifetime {formatCurrencyIdrCompact(detailBadges.lifetime_value)}</span>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                <section className="border-b border-slate-200 p-4">
                  <PanelLabel icon={<Sparkles size={11} />}>AI Summary</PanelLabel>
                  {loadingContactDetail ? (
                    <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-500">
                      Memuat AI summary...
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="rounded-md border border-violet-200 bg-violet-50 px-2.5 py-2 text-xs leading-relaxed text-slate-700">
                        {selectedContactDetail?.ai_summary?.text || 'Belum ada AI summary.'}
                      </div>
                      <div className="grid gap-2 md:grid-cols-2">
                        <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600">
                          <div className="text-[10px] uppercase tracking-[0.08em] text-slate-400">Workflow</div>
                          <div className="mt-1 font-semibold text-slate-800">{workflowSummary.title}</div>
                          <div className="mt-1 text-[11px] leading-relaxed text-slate-500">{workflowSummary.detail}</div>
                        </div>
                        <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600">
                          <div className="text-[10px] uppercase tracking-[0.08em] text-slate-400">RAG Context</div>
                          <div className="mt-1 font-semibold text-slate-800">{ragSummary.label}</div>
                          <div className="mt-1 text-[11px] leading-relaxed text-slate-500">{ragSummary.detail}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                <section className="border-b border-slate-200 p-4">
                  <PanelLabel icon={<Zap size={11} />}>Live Signals</PanelLabel>
                  <div className="rounded-md border border-slate-200 bg-white px-3">
                    <SignalRow
                      label="Sentiment"
                      value={selectedContactDetail?.live_signals?.sentiment?.value || '-'}
                      tone={resolveSignalTone(selectedContactDetail?.live_signals?.sentiment?.tone || null)}
                    />
                    <SignalRow
                      label="Intent"
                      value={selectedContactDetail?.live_signals?.intent?.value || '-'}
                      tone={resolveSignalTone(selectedContactDetail?.live_signals?.intent?.tone || null)}
                    />
                    <SignalRow
                      label="Buying Stage"
                      value={selectedContactDetail?.live_signals?.buying_stage?.value || '-'}
                      tone={resolveSignalTone(selectedContactDetail?.live_signals?.buying_stage?.tone || null)}
                    />
                    <SignalRow
                      label="Churn Risk"
                      value={selectedContactDetail?.live_signals?.churn_risk?.value || '-'}
                      tone={resolveSignalTone(selectedContactDetail?.live_signals?.churn_risk?.tone || null)}
                      isLast
                    />
                  </div>
                </section>

                <section className="border-b border-slate-200 p-4">
                  <PanelLabel icon={<FileText size={11} />}>Pipeline · Open Cart</PanelLabel>
                  {loadingContactDetail ? (
                    <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-500">
                      Memuat open cart...
                    </div>
                  ) : selectedOpenCart ? (
                    <div className="rounded-md border border-slate-200 bg-white p-2.5 text-xs text-slate-700">
                      <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                        {selectedOpenCart.items.length > 0 ? (
                          selectedOpenCart.items.map((item) => (
                            <div className="flex gap-2" key={item.id}>
                              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-dashed border-slate-200 text-[10px] text-slate-400">
                                IMG
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">{item.productName}</p>
                                <p className="text-[11px] text-slate-500">
                                  Qty {item.quantity} · {formatCurrencyIdr(item.lineTotal)}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-[11px] text-slate-500">Item belum tersedia.</div>
                        )}
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-dashed border-slate-200 pt-2">
                        <span className="text-[11px] text-slate-500">
                          {selectedOpenCart.shippingFee <= 0
                            ? `Free ongkir${selectedOpenCart.shippingArea ? ` ${selectedOpenCart.shippingArea}` : ''}`
                            : `Ongkir ${formatCurrencyIdr(selectedOpenCart.shippingFee)}`}
                        </span>
                        <b>{formatCurrencyIdr(selectedOpenCart.grandTotal)}</b>
                      </div>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Metode bayar: {selectedOpenCart.paymentMethod || '-'}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-500">
                      Belum ada open cart aktif.
                    </div>
                  )}
                </section>

                <section className="border-b border-slate-200 p-4">
                  <PanelLabel icon={<Bot size={11} />}>Ops Insights</PanelLabel>
                  <div className="space-y-2">
                    {opsInsights.map((insight) => (
                      <div
                        key={insight}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[11px] leading-relaxed text-slate-600"
                      >
                        {insight}
                      </div>
                    ))}
                  </div>
                </section>

                {backendNotes.length > 0 ? (
                  <section className="p-4">
                    <PanelLabel icon={<AlertCircle size={11} />}>Backend Gap Notes</PanelLabel>
                    <div className="space-y-2">
                      {backendNotes.map((note) => (
                        <div
                          key={note}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[11px] leading-relaxed text-slate-500"
                        >
                          {note}
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}
              </div>
            </aside>
          ) : null}
        </div>
      </section>
    </div>
  )
}
