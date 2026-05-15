import { useState } from 'react'
import { Search, MessageCircle, Instagram, Music2, Globe } from 'lucide-react'
import AdvancedFilter from './AdvancedFilter'
import OrderBy from './OrderBy'
import { Input } from './ui/input'
import { Badge } from './ui/badge'

interface FilterRule { id: string; field: string; operator: string; value: string }
interface Conversation {
  id: string
  inbox_id: string
  meta: {
    sender: { id?: string; name: string; email?: string; phone_number?: string; thumbnail?: string }
    assignee?: { id?: string; name: string; email?: string }
  }
  status: 'open' | 'resolved' | 'pending'
  channel_type: 'whatsapp' | 'instagram' | 'tiktok' | 'web'
  unread_count: number
  timestamp: number
  contact_last_seen_at?: number
  agent_last_seen_at?: number
  additional_attributes?: any
}
interface Props {
  conversations: Conversation[]
  selectedConversation: Conversation | null
  onSelectConversation: (convo: Conversation | null) => void
  loading: boolean
  assigneeType: 'all' | 'unassigned' | 'assigned' | 'resolved'
  onAssigneeTypeChange: (type: 'all' | 'unassigned' | 'assigned' | 'resolved') => void
  title?: string
}

export default function ConversationList({ conversations, selectedConversation, onSelectConversation, loading, assigneeType, onAssigneeTypeChange, title = 'Conversations' }: Props) {
  const [searchQuery, setSearchQuery] = useState('')
  const [advancedFilters, setAdvancedFilters] = useState<FilterRule[]>([])
  const [orderBy, setOrderBy] = useState('last_activity')
  const [orderDirection, setOrderDirection] = useState<'asc' | 'desc'>('desc')

  const sortConversations = (convos: Conversation[]) => {
    const sorted = [...convos]
    sorted.sort((a, b) => {
      let aVal: any = a
      let bVal: any = b

      switch (orderBy) {
        case 'last_activity':
          aVal = a.timestamp
          bVal = b.timestamp
          break
        case 'created_at':
          aVal = a.timestamp
          bVal = b.timestamp
          break
        case 'unread_count':
          aVal = a.unread_count
          bVal = b.unread_count
          break
        case 'sender_name':
          aVal = a.meta.sender.name.toLowerCase()
          bVal = b.meta.sender.name.toLowerCase()
          break
        default:
          aVal = a.timestamp
          bVal = b.timestamp
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return orderDirection === 'desc' ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal)
      }
      return orderDirection === 'desc' ? bVal - aVal : aVal - bVal
    })
    return sorted
  }

  const applyAdvancedFilters = (convos: Conversation[]) => {
    if (advancedFilters.length === 0) return convos
    return convos.filter((convo) => advancedFilters.every((filter) => {
      const matches = (() => {
        switch (filter.field) {
          case 'status':
            return convo.status === filter.value
          case 'assignee': {
            const isAssigned = !!convo.meta.assignee
            return filter.value === 'assigned' ? isAssigned : !isAssigned
          }
          case 'unread': {
            const hasUnread = convo.unread_count > 0
            return filter.value === 'true' ? hasUnread : !hasUnread
          }
          case 'provider': {
            const provider = String(convo.additional_attributes?.provider || '').toLowerCase() || 'unknown'
            return provider === filter.value
          }
          case 'local_state': {
            const hasPendingLocal = Boolean(convo.additional_attributes?.has_pending_local)
            const hasFailedLocal = Boolean(convo.additional_attributes?.has_failed_local)
            if (filter.value === 'sending') return hasPendingLocal
            if (filter.value === 'failed') return hasFailedLocal
            return !hasPendingLocal && !hasFailedLocal
          }
          case 'vip': {
            const isVip = Boolean(convo.additional_attributes?.vip)
            return filter.value === 'true' ? isVip : !isVip
          }
          default:
            return true
        }
      })()
      return filter.operator === 'not_equal' ? !matches : matches
    }))
  }

  const filtered = sortConversations(applyAdvancedFilters(conversations.filter((c) => c.meta.sender.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.meta.sender.email?.toLowerCase().includes(searchQuery.toLowerCase()) || c.meta.sender.phone_number?.toLowerCase().includes(searchQuery.toLowerCase()) || String(c.additional_attributes?.preview || '').toLowerCase().includes(searchQuery.toLowerCase()))))
  const getStatusVariant = (status: string) => status === 'resolved' ? 'secondary' : status === 'pending' ? 'outline' : 'default'
  const getChannelIcon = (type?: string) => type === 'whatsapp' ? <MessageCircle size={14} className="text-green-500" /> : type === 'instagram' ? <Instagram size={14} className="text-pink-600" /> : type === 'tiktok' ? <Music2 size={14} className="text-black" /> : <Globe size={14} className="text-gray-500" />
  const tabs = [{ id: 'all', label: 'All', icon: '💬' }, { id: 'unassigned', label: 'Unserved', icon: '👤' }, { id: 'assigned', label: 'Served', icon: '👥' }, { id: 'resolved', label: 'Resolved', icon: '✓' }]

  return (
    <div className="w-96 glass flex flex-col">
      <div className="p-4 border-b border-white/20">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <div className="flex items-center gap-2"><OrderBy orderBy={orderBy} orderDirection={orderDirection} onOrderByChange={(field, direction) => { setOrderBy(field); setOrderDirection(direction) }} /><AdvancedFilter onApplyFilters={setAdvancedFilters} /></div>
        </div>
        {title !== 'My Inbox' ? <div className="flex gap-2 mb-3 border-b border-white/10">{tabs.map((tab) => <button key={tab.id} onClick={() => onAssigneeTypeChange(tab.id as any)} className={`px-3 py-2 text-sm font-medium transition-colors border-b-2 ${assigneeType === tab.id ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-muted-foreground hover:text-foreground'}`}><span className="mr-1">{tab.icon}</span>{tab.label}</button>)}</div> : null}
        <div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} /><Input type="text" placeholder="Search conversations..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" /></div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? <div className="p-8 text-center text-muted-foreground"><div className="animate-spin text-2xl mb-2">⏳</div>Loading conversations...</div> : filtered.length === 0 ? <div className="p-8 text-center text-muted-foreground"><div className="text-3xl mb-2">💬</div>No conversations found</div> : filtered.map((convo) => {
          const preview = convo.additional_attributes?.preview || convo.meta.sender.email || convo.meta.sender.phone_number || 'No contact'
          const timeLabel = convo.additional_attributes?.time_label || ''
          const hasPendingLocal = Boolean(convo.additional_attributes?.has_pending_local)
          const hasFailedLocal = Boolean(convo.additional_attributes?.has_failed_local)
          return <div key={convo.id} onClick={() => onSelectConversation(convo)} className={`p-4 border-b border-white/10 cursor-pointer transition-colors ${selectedConversation?.id === convo.id ? 'bg-emerald-100/20' : 'hover:bg-white/30'}`}><div className="flex gap-3 mb-2"><div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-semibold flex-shrink-0">{convo.meta.sender.name?.[0]?.toUpperCase() || '?'}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2 mb-0.5"><div className="flex min-w-0 items-center gap-1">{getChannelIcon(convo.channel_type)}<div className="font-semibold text-sm text-foreground truncate">{convo.meta.sender.name}</div></div>{timeLabel ? <div className={`shrink-0 text-[11px] ${hasFailedLocal ? 'text-rose-500' : hasPendingLocal ? 'text-amber-600' : 'text-muted-foreground'}`}>{timeLabel}</div> : null}</div><div className="text-xs text-muted-foreground truncate">{convo.meta.sender.email || convo.meta.sender.phone_number || 'No contact'}</div><div className={`mt-1 text-xs truncate ${hasFailedLocal ? 'text-rose-600' : hasPendingLocal ? 'text-amber-700' : 'text-muted-foreground'}`}>{preview}</div></div></div><div className="flex justify-between items-center gap-2"><div className="flex items-center gap-2"><Badge variant={getStatusVariant(convo.status)} className="text-xs">{convo.status}</Badge>{hasPendingLocal ? <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">Sending</span> : null}{hasFailedLocal ? <span className="rounded-full bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700">Failed</span> : null}</div>{convo.unread_count > 0 ? <span className="text-xs font-semibold bg-red-500 text-white px-2 py-1 rounded-full">{convo.unread_count}</span> : null}</div></div>
        })}
      </div>
    </div>
  )
}
