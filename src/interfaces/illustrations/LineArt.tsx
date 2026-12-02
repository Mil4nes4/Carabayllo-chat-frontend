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
  /**
   * Con un valor (segundos), los trazos se dibujan de izquierda a derecha según su posición en
   * vez de uno tras otro: el último empieza a ese tiempo del primero. Sirve para que varias capas
   * del mismo dibujo avancen juntas.
   */
  sweep?: number | undefined
  /** Dibuja los trazos uno tras otro, los borra y vuelve a empezar (en bucle). */
  loop?: boolean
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

// Otro observador para el dibujo: espera a que la ilustración se vea para empezar a trazarla
// (una sola vez; no depende del scroll).
let revealer: IntersectionObserver | undefined

function revealObserver(): IntersectionObserver | undefined {
  if (typeof IntersectionObserver === 'undefined') return undefined
  revealer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.removeAttribute('data-waiting')
        revealer?.unobserve(entry.target)
      }
    },
    { threshold: 0.25 },
  )
  return revealer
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
  sweep,
  loop = false,
  ...props
}: LineArtProps) {
  const ref = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const svg = ref.current
    if (!svg || (!draw && !loop)) return
    const width = svg.viewBox.baseVal.width || 1
    let index = 0
    svg.querySelectorAll<SVGGraphicsElement>('.t, .d, .a').forEach((node) => {
      if (node.closest('[data-static]')) return
      node.setAttribute('pathLength', '1')
      let wait = delay + index++ * step
      if (sweep !== undefined && typeof node.getBBox === 'function') {
        const left = Math.max(0, Math.min(1, node.getBBox().x / width))
        wait = delay + left * sweep
      }
      node.style.setProperty('--dl', `${wait.toFixed(2)}s`)
    })
    // El bucle no espera a verse: lo pausa el observador de «fuera de la pantalla».
    if (loop) return
    const watcher = revealObserver()
    if (!watcher) return
    svg.setAttribute('data-waiting', '')
    watcher.observe(svg)
    return () => {
      watcher.unobserve(svg)
    }
  }, [draw, loop, step, delay, sweep])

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
      className={cx('line-art', draw && 'draw', loop && 'draw-loop', className)}
      {...props}
    >
      {children}
    </svg>
  )
}
