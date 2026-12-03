import type { ButtonHTMLAttributes } from 'react'

import { cx } from './cx'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const VARIANTS: Record<Variant, string> = {
  // Deshabilitado como el botón de enviar del chat: gris neutro, no un verde desvaído que parece
  // activo. Mientras envía (aria-busy) conserva su color.
  primary:
    'bg-action text-on-action hover:bg-action-hover disabled:not-aria-busy:bg-sunken disabled:not-aria-busy:text-ink-muted',
  secondary:
    'border border-line-strong bg-surface text-ink hover:bg-sunken disabled:opacity-50 disabled:hover:bg-surface',
  ghost: 'text-ink hover:bg-sunken disabled:opacity-50 disabled:hover:bg-transparent',
}

const SIZES: Record<Size, string> = {
  md: 'pointer-coarse:h-11 h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'rounded-control inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150',
        'disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  )
}
