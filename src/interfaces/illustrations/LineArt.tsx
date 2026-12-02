import { useLayoutEffect, useRef, type ReactNode, type SVGProps } from 'react'

import { cx } from '@/interfaces/components/ui/cx'

export interface LineArtProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  children: ReactNode
  /** Dibuja los trazos uno tras otro al aparecer. */
  draw?: boolean
  /** Separación entre trazos, en segundos. */
  step?: number
  /** Retraso inicial, en segundos. */
  delay?: number
}

/**
 * Lienzo de las ilustraciones de trazo fino (decorativas: ocultas para lectores de pantalla).
 * Los elementos marcados con `data-static` (o dentro de uno) no se dibujan: ya tienen su
 * propia animación.
 */
export function LineArt({
  children,
  className,
  draw = false,
  step = 0.06,
  delay = 0,
  ...props
}: LineArtProps) {
  const ref = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const svg = ref.current
    if (!svg || !draw) return
    let index = 0
    svg.querySelectorAll<SVGElement>('.t, .d, .a').forEach((node) => {
      if (node.closest('[data-static]')) return
      node.setAttribute('pathLength', '1')
      node.style.setProperty('--dl', `${(delay + index++ * step).toFixed(2)}s`)
    })
  }, [draw, step, delay])

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      focusable="false"
      className={cx('line-art', draw && 'draw', className)}
      {...props}
    >
      {children}
    </svg>
  )
}
