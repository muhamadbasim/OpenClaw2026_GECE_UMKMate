# Source Reference — Frontend Authenticated Routes

Scope:

```text
apps/frontend/src/routes/_app.tsx
apps/frontend/src/routes/_app/*
```

## `_app.tsx` Source Shape
Must follow `OPENCLAW.md section 9` and `frontend/NAVIGATION-SCOPE.md`.

Canonical layout:

```tsx
export const Route = createFileRoute('/_app')({ component: AppLayout })

function AppLayout() {
  const [agent, setAgent] = useState<Agent | null>(null)
  const [appId, setAppId] = useState(() => localStorage.getItem('scalechat_app_id') || localStorage.getItem('scalechat_org_slug') || '')
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  useEffect(() => {
    const storedAgent = localStorage.getItem('scalechat_user')
    if (storedAgent) setAgent(parseStoredAgent(storedAgent))
    const token = localStorage.getItem('scalechat_token')
    if (token) return setLoading(false)
    syncOrganizationContextFromSession()
  }, [])

  return (
    <AppContext.Provider value={{ appId, agent, toggleSidebar: () => setIsMobileSidebarOpen((v) => !v) }}>
      <div className="ocm-shell flex h-screen overflow-hidden bg-background text-foreground">
        <div className="hidden lg:flex"><Sidebar agent={agent} /></div>
        <div className="flex min-w-0 flex-1 flex-col bg-background">
          <TopBar />
          <div className="relative flex min-h-0 flex-1 pb-16 lg:pb-0"><Outlet /></div>
          <BottomNav onMenuClick={() => setIsMobileSidebarOpen(true)} />
        </div>
      </div>
    </AppContext.Provider>
  )
}
```

## Visible Screenshot Routes
Sidebar-visible routes only:

```text
/dashboard
/chat
/handover
/orders
/customers
/products
/broadcast
/flows
/ai-agents
/ai
/knowledge
/settings
```

## Hidden Compatibility Routes
These may exist but must not be nav entries:

```text
/metrics
/analytics
/developers
/apps
/integration
/help
/pipeline
/team
/templates
/product-stock
/outbound
```

## Page Source Shape
OpenCRM app pages should start with:

```tsx
export const Route = createFileRoute('/_app/page')({ component: Page })

function Page() {
  return (
    <main className="ocm-page">
      <OpenCrmSectionHeader title="..." subtitle="..." actions={...} />
      <section className="ocm-card">...</section>
    </main>
  )
}
```

## Design Token
Use `ocm-shell` on the authenticated shell and `ocm-page` on each protected page.

## Design System
No landing/marketing layout inside protected routes. First authenticated surface is the usable app.
