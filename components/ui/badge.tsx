import * as React from 'react'
import { cn } from '@/lib/cn'

export function Badge({ variant = 'default', className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'success' | 'warn' | 'error' }) {
  const base = 'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium'
  const map = {
    default: 'bg-neutral-200 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100',
    success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    warn: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    error: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
  } as const
  return <span className={cn(base, map[variant], className)} {...props} />
}

