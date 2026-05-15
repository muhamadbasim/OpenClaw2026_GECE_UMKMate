# Backend Source Reference - tsconfig.json

Original source path: `apps/backend/tsconfig.json`
Line count: 28
SHA-256: `c21b6d8f003e0d2c3c1badacdb0f290bcc0a140f3efd0c68dc5a0e7415a29ce3`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````json
{
	"compilerOptions": {
		"target": "ES2022",
		"module": "ESNext",
		"moduleResolution": "bundler",
		"lib": ["ES2022"],
		"strict": true,
		"esModuleInterop": true,
		"skipLibCheck": true,
		"forceConsistentCasingInFileNames": true,
		"resolveJsonModule": true,
		"declaration": true,
		"declarationMap": true,
		"composite": true,
		"outDir": "./dist",
		"rootDir": "./src",
		"types": ["bun"],
		"paths": {
			"@/*": ["./src/*"],
			"@modules/*": ["./src/modules/*"],
			"@lib/*": ["./src/lib/*"],
			"@plugins/*": ["./src/plugins/*"]
		}
	},
	"include": ["src/**/*"],
	"exclude": ["node_modules", "dist"]
}

````
