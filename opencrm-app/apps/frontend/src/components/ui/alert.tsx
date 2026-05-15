import * as React from 'react'
export function Alert({ children, className = '' }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-lg border p-3 text-sm ${className}`}>{children}</div>
}
export function AlertDescription({ children, className = '' }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={className}>{children}</div>
}
