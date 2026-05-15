# Frontend Source Reference - tsconfig.json

Original source path: `apps/frontend/tsconfig.json`
Line count: 31
SHA-256: `0ea046ca03624bcf9c62bb23d346eba41bfb835c0c34d7faa6c16a536fb6dc81`

Use this file as an exact source-shape reference when rebuilding the matching frontend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````json
{
	"include": ["**/*.ts", "**/*.tsx", "**/*.d.ts", "vite.config.js"],

	"compilerOptions": {
		"target": "ES2022",
		"jsx": "react-jsx",
		"module": "ESNext",
		"lib": ["ES2022", "DOM", "DOM.Iterable"],
		"types": ["vite/client"],

		/* Bundler mode */
		"moduleResolution": "bundler",
		"allowImportingTsExtensions": true,
		"verbatimModuleSyntax": false,
		"noEmit": true,

		/* Linting */
		"skipLibCheck": true,
		"strict": true,
		"noUnusedLocals": true,
		"noUnusedParameters": true,
		"noFallthroughCasesInSwitch": true,
		"noUncheckedSideEffectImports": true,
		"baseUrl": ".",
		"paths": {
			"@/*": ["./src/*"],
			"backend": ["../backend/src/index.ts"]
		}
	}
}

````
