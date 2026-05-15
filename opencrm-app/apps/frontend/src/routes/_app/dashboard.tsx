import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/dashboard')({ component: DashboardPage })

function DashboardPage() {
  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Scaffold awal dashboard OpenCRM. KPI dan chart menyusul di parity pass berikutnya.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {['Conversations', 'Customers', 'Orders', 'AI Activity'].map((item) => (
            <div key={item} className="rounded-xl border bg-card p-4 shadow-sm">
              <p className="text-sm text-muted-foreground">{item}</p>
              <p className="mt-2 text-2xl font-semibold">—</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
