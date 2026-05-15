import * as React from 'react'
export function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`w-full rounded-lg border bg-background px-3 py-2 text-sm ${className}`} {...props} />
}
