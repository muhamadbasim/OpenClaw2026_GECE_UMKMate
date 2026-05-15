#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BUILDER_ROOT = path.resolve(__dirname, '..')
const APP_ROOT =
	process.env.OPENCRM_SOURCE_APP ||
	'/Users/triasjaya/Sites/opencrm/opencrm-app'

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

async function walk(dir, root = dir, excluded = []) {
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
			files.push(...(await walk(absolute, root, excluded)))
			continue
		}
		if (entry.isFile()) files.push(relative)
	}
	return files
}

function sha256(buffer) {
	return createHash('sha256').update(buffer).digest('hex')
}

function readJson(relativePath) {
	return JSON.parse(readFileSync(path.join(BUILDER_ROOT, relativePath), 'utf8'))
}

function compareManifest(manifestPath, sourceFiles, errors) {
	const manifest = readJson(manifestPath)
	const manifestMap = new Map(manifest.files.map((file) => [file.path, file]))
	const sourceSet = new Set(sourceFiles)

	for (const file of manifest.files) {
		const sourcePath = path.join(APP_ROOT, file.path)
		const referencePath = path.join(BUILDER_ROOT, file.reference)
		if (!existsSync(sourcePath)) {
			errors.push(`${manifestPath}: source missing for ${file.path}`)
			continue
		}
		if (!existsSync(referencePath)) {
			errors.push(`${manifestPath}: reference missing for ${file.reference}`)
			continue
		}
		const currentSha = sha256(readFileSync(sourcePath))
		if (currentSha !== file.sha256) {
			errors.push(`${manifestPath}: stale sha for ${file.path}`)
		}
		const referenceText = readFileSync(referencePath, 'utf8')
		if (!referenceText.includes(`Original source path: \`${file.path}\``)) {
			errors.push(`${manifestPath}: reference header mismatch for ${file.reference}`)
		}
	}

	for (const file of sourceFiles) {
		if (!manifestMap.has(file)) {
			errors.push(`${manifestPath}: source file not referenced: ${file}`)
		}
	}

	if (manifest.total_files !== manifest.files.length) {
		errors.push(`${manifestPath}: total_files does not match files.length`)
	}
	if (manifest.files.some((file) => !sourceSet.has(file.path))) {
		errors.push(`${manifestPath}: manifest contains paths outside current source set`)
	}
	return manifest
}

function validateDatabase(errors) {
	const schemaSql = readFileSync(path.join(BUILDER_ROOT, 'database/schema.sql'), 'utf8')
	const prisma = readFileSync(
		path.join(APP_ROOT, 'apps/backend/prisma/schema.prisma'),
		'utf8',
	)
	const modelCount = (prisma.match(/^model\s+/gm) || []).length
	const tableCount = (schemaSql.match(/^CREATE TABLE /gm) || []).length
	if (!schemaSql.includes('CREATE TABLE "baileys_sessions"')) {
		errors.push('database/schema.sql missing baileys_sessions table')
	}
	if (!schemaSql.includes('"use_platform_credentials" BOOLEAN DEFAULT false')) {
		errors.push('database/schema.sql missing BYOK default false snapshot')
	}
	if (modelCount !== tableCount) {
		errors.push(
			`database/schema.sql table count ${tableCount} does not match Prisma model count ${modelCount}`,
		)
	}
}

function validateReadOrder(errors) {
	const manifest = readJson('MANIFEST.json')
	const required = [
		'reference/source/INDEX.md',
		'reference/source/ROOT-SOURCE-MANIFEST.json',
		'backend/reference/INDEX.md',
		'backend/reference/BACKEND-SOURCE-MANIFEST.json',
		'frontend/reference/INDEX.md',
		'frontend/reference/FRONTEND-SOURCE-MANIFEST.json',
	]
	for (const item of required) {
		if (!manifest.read_order?.includes(item)) {
			errors.push(`MANIFEST.json read_order missing ${item}`)
		}
	}
}

const excluded = []
const files = (await walk(APP_ROOT, APP_ROOT, excluded)).sort((a, b) =>
	a.localeCompare(b),
)
const rootFiles = files.filter(
	(file) => !file.startsWith('apps/frontend/') && !file.startsWith('apps/backend/'),
)
const frontendFiles = files.filter((file) => file.startsWith('apps/frontend/'))
const backendFiles = files.filter((file) => file.startsWith('apps/backend/'))

const errors = []
const rootManifest = compareManifest(
	'reference/source/ROOT-SOURCE-MANIFEST.json',
	rootFiles,
	errors,
)
const frontendManifest = compareManifest(
	'frontend/reference/FRONTEND-SOURCE-MANIFEST.json',
	frontendFiles,
	errors,
)
const backendManifest = compareManifest(
	'backend/reference/BACKEND-SOURCE-MANIFEST.json',
	backendFiles,
	errors,
)
validateDatabase(errors)
validateReadOrder(errors)

const excludedSummary = {}
for (const item of excluded) {
	excludedSummary[item.reason] = (excludedSummary[item.reason] || 0) + 1
}

const report = {
	source_root: APP_ROOT,
	root_files: rootManifest.files.length,
	frontend_files: frontendManifest.files.length,
	backend_files: backendManifest.files.length,
	excluded_summary: excludedSummary,
	errors,
}

console.log(JSON.stringify(report, null, 2))
if (errors.length > 0) process.exit(1)
