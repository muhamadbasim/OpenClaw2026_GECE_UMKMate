# Frontend Source Reference - src/routes/_app/outbound.tsx

Original source path: `apps/frontend/src/routes/_app/outbound.tsx`
Line count: 10
SHA-256: `ba0e80c767cff05b385fc5e65137c7a38c18efbdeaed2bb9217b0c7a49154039`

Use this file as an exact source-shape reference when rebuilding the matching frontend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````tsx
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/outbound')({
	beforeLoad: () => {
		throw redirect({
			to: '/broadcast',
		})
	},
})

````
