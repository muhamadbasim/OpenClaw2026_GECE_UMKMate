export default function OrderBy({ onOrderByChange }: { orderBy?: string; orderDirection?: 'asc' | 'desc'; onOrderByChange?: (field: string, direction: 'asc' | 'desc') => void }) {
  return (
    <button
      type="button"
      onClick={() => onOrderByChange?.('last_activity', 'desc')}
      className="rounded-md border px-2 py-1 text-xs text-muted-foreground"
    >
      Sort
    </button>
  )
}
