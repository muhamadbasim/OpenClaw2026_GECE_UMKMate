import { useMemo, useState } from 'react'

type FilterRule = {
  id: string
  field: string
  operator: string
  value: string
}

const FIELD_OPTIONS = [
  { value: 'status', label: 'Status' },
  { value: 'assignee', label: 'Assignee' },
  { value: 'unread', label: 'Unread' },
  { value: 'provider', label: 'Provider' },
  { value: 'local_state', label: 'Local state' },
  { value: 'vip', label: 'VIP' },
]

const VALUE_OPTIONS: Record<string, { value: string; label: string }[]> = {
  status: [
    { value: 'open', label: 'Open' },
    { value: 'pending', label: 'Pending' },
    { value: 'resolved', label: 'Resolved' },
  ],
  assignee: [
    { value: 'assigned', label: 'Assigned' },
    { value: 'unassigned', label: 'Unassigned' },
  ],
  unread: [
    { value: 'true', label: 'Has unread' },
    { value: 'false', label: 'No unread' },
  ],
  provider: [
    { value: 'official', label: 'Official' },
    { value: 'baileys', label: 'Baileys' },
    { value: 'unknown', label: 'Unknown' },
  ],
  local_state: [
    { value: 'sending', label: 'Sending' },
    { value: 'failed', label: 'Failed' },
    { value: 'idle', label: 'Idle only' },
  ],
  vip: [
    { value: 'true', label: 'VIP' },
    { value: 'false', label: 'Non-VIP' },
  ],
}

const QUICK_FILTERS: Array<{ label: string; rule: FilterRule }> = [
  { label: 'Unread', rule: { id: 'quick-unread', field: 'unread', operator: 'equal', value: 'true' } },
  { label: 'Assigned', rule: { id: 'quick-assigned', field: 'assignee', operator: 'equal', value: 'assigned' } },
  { label: 'Failed send', rule: { id: 'quick-failed', field: 'local_state', operator: 'equal', value: 'failed' } },
  { label: 'Sending', rule: { id: 'quick-sending', field: 'local_state', operator: 'equal', value: 'sending' } },
  { label: 'VIP', rule: { id: 'quick-vip', field: 'vip', operator: 'equal', value: 'true' } },
]

function createRule(field = 'status'): FilterRule {
  return {
    id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    field,
    operator: 'equal',
    value: VALUE_OPTIONS[field]?.[0]?.value || '',
  }
}

export default function AdvancedFilter({ onApplyFilters }: { onApplyFilters?: (rules: FilterRule[]) => void }) {
  const [open, setOpen] = useState(false)
  const [rules, setRules] = useState<FilterRule[]>([])

  const activeQuickLabels = useMemo(() => {
    return QUICK_FILTERS.filter(({ rule }) =>
      rules.some((item) => item.field === rule.field && item.operator === rule.operator && item.value === rule.value),
    ).map((item) => item.label)
  }, [rules])

  const applyRules = (nextRules: FilterRule[]) => {
    setRules(nextRules)
    onApplyFilters?.(nextRules)
  }

  const toggleQuickFilter = (rule: FilterRule) => {
    const exists = rules.some((item) => item.field === rule.field && item.operator === rule.operator && item.value === rule.value)
    if (exists) {
      applyRules(rules.filter((item) => !(item.field === rule.field && item.operator === rule.operator && item.value === rule.value)))
      return
    }
    applyRules([...rules, { ...rule, id: `${rule.id}-${Date.now()}` }])
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="rounded-md border px-2 py-1 text-xs text-muted-foreground"
      >
        Filter{rules.length > 0 ? ` (${rules.length})` : ''}
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-20 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-slate-800">Advanced filter</div>
              <div className="text-[11px] text-slate-500">Saring inbox berdasarkan status, owner, provider, dan local state.</div>
            </div>
            {rules.length > 0 ? (
              <button
                type="button"
                onClick={() => applyRules([])}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-900"
              >
                Reset
              </button>
            ) : null}
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            {QUICK_FILTERS.map(({ label, rule }) => {
              const active = activeQuickLabels.includes(label)
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleQuickFilter(rule)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'}`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          <div className="space-y-2">
            {rules.length === 0 ? (
              <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                Belum ada rule aktif. Pakai quick filter atau tambahkan rule manual.
              </div>
            ) : (
              rules.map((rule) => {
                const valueOptions = VALUE_OPTIONS[rule.field] || []
                return (
                  <div key={rule.id} className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
                    <select
                      value={rule.field}
                      onChange={(event) => {
                        const field = event.target.value
                        const nextValue = VALUE_OPTIONS[field]?.[0]?.value || ''
                        applyRules(rules.map((item) => item.id === rule.id ? { ...item, field, value: nextValue } : item))
                      }}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] text-slate-700"
                    >
                      {FIELD_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <select
                      value={rule.operator}
                      onChange={(event) => applyRules(rules.map((item) => item.id === rule.id ? { ...item, operator: event.target.value } : item))}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] text-slate-700"
                    >
                      <option value="equal">is</option>
                      <option value="not_equal">is not</option>
                    </select>
                    <select
                      value={rule.value}
                      onChange={(event) => applyRules(rules.map((item) => item.id === rule.id ? { ...item, value: event.target.value } : item))}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] text-slate-700"
                    >
                      {valueOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={() => applyRules(rules.filter((item) => item.id !== rule.id))}
                      className="rounded-md border border-slate-200 px-2 py-1.5 text-[11px] text-slate-500 hover:text-rose-600"
                    >
                      ✕
                    </button>
                  </div>
                )
              })
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => applyRules([...rules, createRule()])}
              className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
            >
              + Add rule
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
