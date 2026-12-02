import { useEffect, useLayoutEffect, useRef, type ReactNode, type SVGProps } from 'react'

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

// Un solo observador para todas las ilustraciones: marca con `data-off` las que salen de la
// pantalla, y el CSS pausa sus animaciones continuas (río, humo, aves…) mientras no se ven.
let observer: IntersectionObserver | undefined

function offscreenObserver(): IntersectionObserver | undefined {
  if (typeof IntersectionObserver === 'undefined') return undefined
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.toggleAttribute('data-off', !entry.isIntersecting)
    },
    { rootMargin: '200px 0px' },
  )
  return observer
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

  useEffect(() => {
    const svg = ref.current
    const watcher = offscreenObserver()
    if (!svg || !watcher) return
    watcher.observe(svg)
    return () => {
      watcher.unobserve(svg)
    }
  }, [])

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
