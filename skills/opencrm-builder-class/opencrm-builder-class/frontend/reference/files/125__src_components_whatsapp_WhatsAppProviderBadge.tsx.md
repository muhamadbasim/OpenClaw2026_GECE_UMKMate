# Frontend Source Reference - src/components/whatsapp/WhatsAppProviderBadge.tsx

Original source path: `apps/frontend/src/components/whatsapp/WhatsAppProviderBadge.tsx`
Line count: 34
SHA-256: `520e9525044449cc6d420e868c0af037545315f22d242d2ec76b7db5d9f55ac5`

Use this file as an exact source-shape reference when rebuilding the matching frontend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````tsx
type WhatsAppProviderBadgeProps = {
	provider?: string | null
	className?: string
}

function normalizeWhatsappProviderLabel(provider?: string | null) {
	return String(provider || '').trim().toLowerCase() === 'baileys'
		? 'Non Official (Baileys)'
		: 'Official WABA'
}

function normalizeWhatsappProviderClassName(provider?: string | null) {
	return String(provider || '').trim().toLowerCase() === 'baileys'
		? 'border-amber-200 bg-amber-50 text-amber-700'
		: 'border-emerald-200 bg-emerald-50 text-emerald-700'
}

export function WhatsAppProviderBadge({
	provider,
	className = '',
}: WhatsAppProviderBadgeProps) {
	return (
		<span
			className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${normalizeWhatsappProviderClassName(
				provider,
			)} ${className}`.trim()}
		>
			{normalizeWhatsappProviderLabel(provider)}
		</span>
	)
}

export { normalizeWhatsappProviderLabel }

````
