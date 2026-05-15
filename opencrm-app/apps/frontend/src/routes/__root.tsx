import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { useEffect, useState } from 'react'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'OpenCRM - WhatsApp CRM Platform' },
      { name: 'description', content: 'OpenCRM - WhatsApp-first customer engagement platform' },
    ],
    links: [],
  }),
  component: () => <Outlet />,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)
  const shouldShowTanStackDevtools = mounted && import.meta.env.DEV && import.meta.env.VITE_SHOW_TANSTACK_DEVTOOLS === 'true'
  useEffect(() => setMounted(true), [])

  return (
    <html lang="en" suppressHydrationWarning>
      <head><HeadContent /></head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="opencrm-theme">
          {children}
          <Toaster closeButton position="top-right" richColors />
          {shouldShowTanStackDevtools ? (
            <TanStackDevtools config={{ position: 'bottom-right' }} plugins={[{ name: 'Tanstack Router', render: <TanStackRouterDevtoolsPanel /> }]} />
          ) : null}
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
