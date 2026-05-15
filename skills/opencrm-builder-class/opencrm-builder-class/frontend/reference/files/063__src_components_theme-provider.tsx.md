# Frontend Source Reference - src/components/theme-provider.tsx

Original source path: `apps/frontend/src/components/theme-provider.tsx`
Line count: 10
SHA-256: `fc1feb8748d7f6f99a37ea09e0cae73103f8468cc0aa231502600c99c7c1c6b2`

Use this file as an exact source-shape reference when rebuilding the matching frontend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````tsx
import * as React from 'react'
import {
	ThemeProvider as NextThemesProvider,
	type ThemeProviderProps,
} from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
	return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}

````
