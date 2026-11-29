import type { ReactNode } from 'react'

import { cx } from './cx'

export interface ChipProps {
  children: ReactNode
  /** Si se indica, el chip es un enlace. */
  href?: string
  className?: string
}

const BASE =
  'inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink-muted'

export function Chip({ children, href, className }: ChipProps) {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={cx(BASE, 'hover:border-brand hover:text-brand transition-colors', className)}
      >
        {children}
      </a>
    )
  }
  return <span className={cx(BASE, className)}>{children}</span>
}
