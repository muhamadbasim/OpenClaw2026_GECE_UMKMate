import * as React from 'react'

export function Badge({ className = '', children }: React.HTMLAttributes<HTMLSpanElement> & { variant?: string }) {
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${className}`}>{children}</span>
}
