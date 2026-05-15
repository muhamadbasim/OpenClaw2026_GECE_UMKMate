export function OpenCrmAvatar({ name, size = 32, online = false }: { name?: string; size?: number; online?: boolean }) {
  const label = String(name || 'U').trim().slice(0, 1).toUpperCase()
  return (
    <div className="relative inline-flex items-center justify-center rounded-full bg-primary/15 font-semibold text-primary" style={{ width: size, height: size }}>
      {label}
      {online ? <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-background" /> : null}
    </div>
  )
}
