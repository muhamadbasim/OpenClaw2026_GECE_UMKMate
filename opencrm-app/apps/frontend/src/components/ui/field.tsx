import * as React from 'react'
export function Field({ children, className = '' }: React.HTMLAttributes<HTMLDivElement>) { return <div className={`space-y-2 ${className}`}>{children}</div> }
export function FieldGroup({ children, className = '' }: React.HTMLAttributes<HTMLDivElement>) { return <div className={`space-y-4 ${className}`}>{children}</div> }
export function FieldLabel({ children, className = '', ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) { return <label className={`block text-sm font-medium ${className}`} {...props}>{children}</label> }
export function FieldDescription({ children, className = '' }: React.HTMLAttributes<HTMLParagraphElement>) { return <p className={`text-xs text-muted-foreground ${className}`}>{children}</p> }
