#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BUILDER_ROOT = path.resolve(__dirname, '..')
const APP_ROOT =
	process.env.OPENCRM_SOURCE_APP ||
	'/Users/triasjaya/Sites/opencrm/opencrm-app'
const GENERATED_AT =
	process.env.OPENCRM_REFERENCE_DATE ||
	new Date().toISOString().slice(0, 10)

const binaryExtensions = new Set([
	'.avif',
	'.gif',
	'.ico',
	'.jpeg',
	'.jpg',
	'.mp3',
	'.pdf',
	'.png',
	'.wasm',
	'.webp',
	'.woff',
	'.woff2',
	'.zip',
])

const exactSecretFiles = new Set(['.env', '-b'])
const exactIgnoredFiles = new Set(['.DS_Store'])
const ignoredDirNames = new Set([
	'.git',
	'.cache',
	'.output',
	'.tanstack',
	'coverage',
	'dist',
	'node_modules',
	'test-results',
])

function normalizePath(value) {
	return value.split(path.sep).join('/')
}

function getExcludeReason(relativePath) {
	const normalized = normalizePath(relativePath)
	const basename = path.posix.basename(normalized)
	const segments = normalized.split('/')
	const extension = path.posix.extname(normalized).toLowerCase()

	if (exactSecretFiles.has(basename) || /^\.env(\.|$)/.test(basename)) {
		return 'secret/local env'
	}
	if (exactIgnoredFiles.has(basename)) return 'machine metadata'
	if (ignoredDirNames.has(basename)) return 'runtime/build artifact'
	if (segments.some((segment) => ignoredDirNames.has(segment))) {
		return 'runtime/build artifact'
	}
	if (normalized === '.collaborator/cloudflared-backend.log') return 'runtime log'
	if (basename.endsWith('.log')) return 'runtime log'
	if (basename.endsWith('.tsbuildinfo')) return 'build cache'
	if (normalized.startsWith('apps/backend/src/generated/prisma/')) {
		return 'generated Prisma client'
	}
	if (binaryExtensions.has(extension)) return 'binary asset'
	return null
}

async function walk(dir, root = dir) {
	const entries = await readdir(dir, { withFileTypes: true })
	const files = []
	for (const entry of entries) {
		const absolute = path.join(dir, entry.name)
		const relative = normalizePath(path.relative(root, absolute))
		const reason = getExcludeReason(relative)
		if (reason) {
			excluded.push({ path: relative, reason })
			continue
		}
		if (entry.isDirectory()) {
			files.push(...(await walk(absolute, root)))
			continue
		}
		if (entry.isFile()) files.push(relative)
	}
	return files
}

function languageFor(filePath) {
	const ext = path.posix.extname(filePath).toLowerCase()
	if (filePath.endsWith('Dockerfile') || filePath.includes('/Dockerfile')) return 'dockerfile'
	if (ext === '.css') return 'css'
	if (ext === '.csv') return 'csv'
	if (ext === '.html') return 'html'
	if (ext === '.json') return 'json'
	if (ext === '.md') return 'md'
	if (ext === '.mjs' || ext === '.js') return 'js'
	if (ext === '.prisma') return 'prisma'
	if (ext === '.sh') return 'bash'
	if (ext === '.sql') return 'sql'
	if (ext === '.ts') return 'ts'
	if (ext === '.tsx') return 'tsx'
	if (ext === '.yaml' || ext === '.yml') return 'yaml'
	if (ext === '.toml') return 'toml'
	return ''
}

function fenceFor(content) {
	const runs = [...content.matchAll(/`+/g)].map((match) => match[0].length)
	return '`'.repeat(Math.max(4, ...runs.map((run) => run + 1)))
}

function referenceName(index, relativePath) {
	const sanitized = relativePath
		.replace(/^\.\//, '')
		.replace(/\$/g, 'dollar')
		.replace(/^__root/, 'root')
		.replace(/\/__root/g, '/root')
		.replace(/^_app/, 'app')
		.replace(/\/_app/g, '/app')
		.replace(/[\\/]/g, '_')
	return `${String(index).padStart(3, '0')}__${sanitized}.md`
}

function lineCount(content) {
	if (content.length === 0) return 0
	return content.split(/\r\n|\r|\n/).length
}

function sha256(buffer) {
	return createHash('sha256').update(buffer).digest('hex')
}

function groupFor(kind, relativePath) {
	const parts = relativePath.split('/')
	if (kind === 'frontend') {
		if (parts[0] === 'public') return 'public'
		if (parts[0] !== 'src') return 'root'
		if (parts[1] === 'components' && parts[2]) {
			const componentSubgroups = new Set([
				'apps',
				'developers',
				'flows',
				'opencrm',
				'settings',
				'ui',
				'whatsapp',
			])
			return componentSubgroups.has(parts[2])
				? `src/components/${parts[2]}`
				: 'src/components'
		}
		if (parts[1] === 'routes' && parts[2] === '_app') return 'src/routes/_app'
		if (parts[1] === 'routes') return 'src/routes'
		if (['hooks', 'lib', 'types'].includes(parts[1])) return `src/${parts[1]}`
		return 'src/core'
	}
	if (kind === 'backend') {
		if (parts[0] === 'prisma' && parts[1] === 'migrations') return 'prisma/migrations'
		if (parts[0] === 'prisma') return 'prisma'
		if (parts[0] === 'scripts') return 'scripts'
		if (parts[0] === 'knowledge') return 'knowledge'
		if (parts[0] === 'src' && parts[1]) {
			const srcSubgroups = new Set([
				'lib',
				'modules',
				'plugins',
				'routes',
				'types',
				'workers',
			])
			return srcSubgroups.has(parts[1]) ? `src/${parts[1]}` : 'src/core'
		}
		if (parts[0] === 'test') return 'test'
		return 'root'
	}
	if (parts[0] === '.github' && parts[1]) return `.github/${parts[1]}`
	if (parts[0] === 'deploy' && parts[1]) {
		const deploySubgroups = new Set([
			'certs',
			'helm',
			'k8s',
			'local',
			'nginx',
			'runbooks',
			'scripts',
			'vps',
		])
		return deploySubgroups.has(parts[1]) ? `deploy/${parts[1]}` : 'deploy'
	}
	return 'root'
}

function titleFor(kind) {
	if (kind === 'frontend') return 'Frontend'
	if (kind === 'backend') return 'Backend'
	return 'Root'
}

async function generateReferenceSet({
	kind,
	sourcePrefix,
	fileList,
	outputDir,
	manifestPath,
	indexPath,
	purpose,
	criticalPaths = [],
}) {
	const files = (fileList ||
		sourceFiles
			.filter((file) => file === sourcePrefix || file.startsWith(`${sourcePrefix}/`))
			.map((file) => file.slice(sourcePrefix.length).replace(/^\//, '')))
		.sort((a, b) => a.localeCompare(b))

	rmSync(outputDir, { recursive: true, force: true })
	mkdirSync(outputDir, { recursive: true })

	const manifestFiles = []
	for (const [index, relativePath] of files.entries()) {
		const appPath = `${sourcePrefix}/${relativePath}`
			.replace(/^\//, '')
			.replace(/\/+/g, '/')
		const absolute = path.join(APP_ROOT, appPath)
		const buffer = await readFile(absolute)
		const content = buffer.toString('utf8')
		const reference = normalizePath(
			path.relative(
				BUILDER_ROOT,
				path.join(outputDir, referenceName(index + 1, relativePath)),
			),
		)
		const fence = fenceFor(content)
		const body = [
			`# ${titleFor(kind)} Source Reference - ${relativePath}`,
			'',
			`Original source path: \`${appPath}\``,
			`Line count: ${lineCount(content)}`,
			`SHA-256: \`${sha256(buffer)}\``,
			'',
			`Use this file as an exact source-shape reference when rebuilding the matching ${kind} file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless \`OPENCLAW.md\` explicitly overrides a visible navigation scope.`,
			'',
			`${fence}${languageFor(relativePath)}`,
			content,
			fence,
			'',
		].join('\n')
		writeFileSync(path.join(BUILDER_ROOT, reference), body)
		manifestFiles.push({
			path: appPath,
			reference,
			lines: lineCount(content),
			bytes: buffer.length,
			sha256: sha256(buffer),
			group: groupFor(kind, relativePath),
		})
	}

	const groups = {}
	for (const file of manifestFiles) groups[file.group] = (groups[file.group] || 0) + 1
	const manifest = {
		generated_at: GENERATED_AT,
		source_root: path.join(APP_ROOT, sourcePrefix),
		purpose,
		policy:
			'Reference files are documentation only. Use them to recreate generated app files under $OPENCRM_APP; do not copy secrets or runtime artifacts.',
		total_files: manifestFiles.length,
		total_bytes: manifestFiles.reduce((sum, file) => sum + file.bytes, 0),
		groups,
		critical_paths: criticalPaths,
		files: manifestFiles,
	}

	writeFileSync(
		path.join(BUILDER_ROOT, manifestPath),
		`${JSON.stringify(manifest, null, 2)}\n`,
	)

	const criticalRows = criticalPaths
		.map((filePath) => {
			const match = manifestFiles.find((file) => file.path === filePath)
			return match ? `| \`${filePath}\` | \`${match.reference}\` |` : null
		})
		.filter(Boolean)
		.join('\n')
	const fullRows = manifestFiles
		.map(
			(file) =>
				`| \`${file.path}\` | \`${file.reference}\` | ${file.lines} | \`${file.sha256}\` |`,
		)
		.join('\n')
	const groupRows = Object.entries(groups)
		.map(([group, count]) => `| ${group} | ${count} |`)
		.join('\n')

	const index = [
		`# ${titleFor(kind)} Reference Index`,
		'',
		`This folder contains exact split ${kind} source references generated from \`${path.join(APP_ROOT, sourcePrefix)}\`.`,
		'',
		'## How OpenClaw Must Use This',
		'1. Read `OPENCLAW.md` first.',
		`2. Read this index and \`${manifestPath}\` before implementing ${kind} files.`,
		'3. Open the reference file that matches the target output path.',
		'4. Recreate the generated app file under `$OPENCRM_APP` using the reference shape.',
		'5. Preserve imports, config keys, API endpoints, localStorage/cookie keys, env variable names, and route behavior.',
		'6. These reference files are documentation only. Do not copy them into runtime source paths.',
		'',
		'## Summary',
		'| Group | Files |',
		'|---|---:|',
		groupRows,
		'',
		`Total referenced files: ${manifestFiles.length}`,
		'',
		'## Critical References',
		'| Output file | Reference file |',
		'|---|---|',
		criticalRows || '| _None configured_ | |',
		'',
		'## Full File Map',
		'| Output file | Reference file | Lines | SHA-256 |',
		'|---|---|---:|---|',
		fullRows,
		'',
	].join('\n')
	writeFileSync(path.join(BUILDER_ROOT, indexPath), index)
	return manifest
}

function regenerateDatabaseSchema() {
	const prismaBin = path.join(APP_ROOT, 'apps/backend/node_modules/.bin/prisma')
	if (!existsSync(prismaBin)) {
		throw new Error(`Prisma CLI not found at ${prismaBin}`)
	}
	const backendCwd = path.join(APP_ROOT, 'apps/backend')
	const sql = execFileSync(
		prismaBin,
		[
			'migrate',
			'diff',
			'--from-empty',
			'--to-schema=prisma/schema.prisma',
			'--script',
		],
		{ cwd: backendCwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
	)
	const header = [
		'-- ============================================================',
		'-- OpenCRM (Scalebiz) — Full Database Schema',
		`-- Generated from: ${path.join(APP_ROOT, 'apps/backend/prisma/schema.prisma')}`,
		`-- Snapshot date: ${GENERATED_AT}`,
		'-- PostgreSQL 15+ required',
		'--',
		'-- USAGE:',
		'--   1. Create database:  CREATE DATABASE opencrm_db;',
		'--   2. Connect:          \\c opencrm_db',
		'--   3. Run this file:    \\i schema.sql',
		'--',
		'-- NOTE: This is a SNAPSHOT for reference/import.',
		'--       Source of truth: apps/backend/prisma/schema.prisma',
		'-- ============================================================',
		'',
		'-- Required Extensions',
		'CREATE EXTENSION IF NOT EXISTS vector;',
		'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";',
		'',
	].join('\n')
	writeFileSync(path.join(BUILDER_ROOT, 'database/schema.sql'), `${header}${sql}`)
}

const excluded = []
const sourceFiles = await walk(APP_ROOT)

const rootFiles = sourceFiles.filter(
	(file) => !file.startsWith('apps/frontend/') && !file.startsWith('apps/backend/'),
)

const rootCritical = [
	'package.json',
	'bun.lock',
	'bunfig.toml',
	'tsconfig.json',
	'biome.json',
	'.gitignore',
	'.dockerignore',
	'.env.example',
	'Dockerfile',
	'run-backend.sh',
	'run-frontend.sh',
].filter((file) => rootFiles.includes(file))

const frontendCritical = [
	'apps/frontend/package.json',
	'apps/frontend/vite.config.ts',
	'apps/frontend/components.json',
	'apps/frontend/.env.example',
	'apps/frontend/Dockerfile',
	'apps/frontend/src/styles.css',
	'apps/frontend/src/router.tsx',
	'apps/frontend/src/routeTree.gen.ts',
	'apps/frontend/src/routes/__root.tsx',
	'apps/frontend/src/routes/login.tsx',
	'apps/frontend/src/routes/register.tsx',
	'apps/frontend/src/routes/onboarding.tsx',
	'apps/frontend/src/routes/_app.tsx',
	'apps/frontend/src/components/Sidebar.tsx',
	'apps/frontend/src/components/TopBar.tsx',
	'apps/frontend/src/components/BottomNav.tsx',
	'apps/frontend/src/components/whatsapp/WhatsAppConnectModal.tsx',
	'apps/frontend/src/components/whatsapp/WhatsAppProviderBadge.tsx',
	'apps/frontend/src/components/opencrm/opencrm.css',
	'apps/frontend/src/components/opencrm/shared.tsx',
	'apps/frontend/src/lib/opencrm-navigation.ts',
	'apps/frontend/src/lib/organization.ts',
	'apps/frontend/src/lib/api.ts',
	'apps/frontend/src/lib/server.ts',
	'apps/frontend/src/lib/socket.ts',
	'apps/frontend/src/routes/_app/settings.tsx',
]

const backendCritical = [
	'apps/backend/package.json',
	'apps/backend/.env.example',
	'apps/backend/Dockerfile',
	'apps/backend/prisma.config.ts',
	'apps/backend/prisma/schema.prisma',
	'apps/backend/prisma/seed.ts',
	'apps/backend/prisma/migrations/20260506162000_set_byok_default_for_ai_settings/migration.sql',
	'apps/backend/prisma/migrations/20260506173000_add_baileys_sessions/migration.sql',
	'apps/backend/src/index.ts',
	'apps/backend/src/auth.ts',
	'apps/backend/src/modules/index.ts',
	'apps/backend/src/modules/auth/index.ts',
	'apps/backend/src/modules/whatsapp/index.ts',
	'apps/backend/src/modules/whatsapp/service.ts',
	'apps/backend/src/modules/whatsapp/baileys-runtime.ts',
	'apps/backend/src/modules/whatsapp/baileys-service-client.ts',
	'apps/backend/src/modules/whatsapp/baileys-storage.ts',
	'apps/backend/src/modules/whatsapp/webhook-config.ts',
	'apps/backend/src/modules/webhook/index.ts',
	'apps/backend/src/workers/index.ts',
	'apps/backend/test/baileys-storage.test.ts',
	'apps/backend/test/whatsapp-service.baileys.test.ts',
	'apps/backend/test/whatsapp-webhook-config.test.ts',
	'apps/backend/test/workers-whatsapp-provider.test.ts',
]

await generateReferenceSet({
	kind: 'root',
	sourcePrefix: '',
	fileList: rootFiles,
	outputDir: path.join(BUILDER_ROOT, 'reference/source/files'),
	manifestPath: 'reference/source/ROOT-SOURCE-MANIFEST.json',
	indexPath: 'reference/source/INDEX.md',
	purpose: 'Exact split root/deploy/config source reference for OpenClaw rebuild parity.',
	criticalPaths: rootCritical,
})

await generateReferenceSet({
	kind: 'frontend',
	sourcePrefix: 'apps/frontend',
	outputDir: path.join(BUILDER_ROOT, 'frontend/reference/files'),
	manifestPath: 'frontend/reference/FRONTEND-SOURCE-MANIFEST.json',
	indexPath: 'frontend/reference/INDEX.md',
	purpose: 'Exact split frontend source reference for OpenClaw rebuild parity.',
	criticalPaths: frontendCritical,
})

await generateReferenceSet({
	kind: 'backend',
	sourcePrefix: 'apps/backend',
	outputDir: path.join(BUILDER_ROOT, 'backend/reference/files'),
	manifestPath: 'backend/reference/BACKEND-SOURCE-MANIFEST.json',
	indexPath: 'backend/reference/INDEX.md',
	purpose: 'Exact split backend source, Prisma, scripts, and tests reference for OpenClaw rebuild parity.',
	criticalPaths: backendCritical,
})

regenerateDatabaseSchema()

const excludedSummary = {}
for (const item of excluded) {
	excludedSummary[item.reason] = (excludedSummary[item.reason] || 0) + 1
}
writeFileSync(
	path.join(BUILDER_ROOT, 'reference/source/EXCLUDED-FILES.json'),
	`${JSON.stringify({ generated_at: GENERATED_AT, source_root: APP_ROOT, excluded_summary: excludedSummary, excluded }, null, 2)}\n`,
)

console.log(
	JSON.stringify(
		{
			generated_at: GENERATED_AT,
			source_root: APP_ROOT,
			total_source_files: sourceFiles.length,
			excluded_summary: excludedSummary,
		},
		null,
		2,
	),
)
