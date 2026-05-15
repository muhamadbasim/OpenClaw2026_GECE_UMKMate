# Frontend Source Reference - src/vite-env.d.ts

Original source path: `apps/frontend/src/vite-env.d.ts`
Line count: 12
SHA-256: `1a7db6568610673449772d7bb031b07a536645024596b0a2620ee9816b09101a`

Use this file as an exact source-shape reference when rebuilding the matching frontend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_API_URL: string
	readonly VITE_SOCKET_URL: string
	readonly VITE_FACEBOOK_APP_ID: string
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}

````
