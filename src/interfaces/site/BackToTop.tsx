import { ArrowUp } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { prefersReducedMotion, supportsScrollTimelines } from '@/interfaces/motion/environment'

import { scrollProgress } from './footer'

/**
 * «Volver arriba» con un anillo que muestra cuánto se ha bajado. El anillo lo llena el CSS ligado
 * al scroll donde existe; si no (o con movimiento reducido), el script escribe `--sp` una vez por
 * cuadro con un oyente pasivo. Al pulsarlo sube y lleva el foco al inicio del contenido, para
 * que el teclado y el lector de pantalla sigan desde ahí.
 */
export function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const button = ref.current
    if (!button || (supportsScrollTimelines() && !prefersReducedMotion())) return
    let frame = 0
    const update = () => {
      frame = 0
      const root = document.documentElement
      const progress = scrollProgress(window.scrollY, root.scrollHeight, window.innerHeight)
      button.style.setProperty('--sp', progress.toFixed(3))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  function goUp() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    document.getElementById('contenido')?.focus({ preventScroll: true })
  }

  return (
    <button ref={ref} type="button" onClick={goUp} className="back-to-top">
      <span>Volver arriba</span>
      <span className="back-to-top-ring" aria-hidden="true">
        <svg className="back-to-top-circle" viewBox="0 0 36 36">
          <circle className="back-to-top-track" cx="18" cy="18" r="15" />
          <circle className="back-to-top-value" cx="18" cy="18" r="15" pathLength="1" />
        </svg>
        <ArrowUp size={14} strokeWidth={2} className="back-to-top-arrow" />
      </span>
    </button>
  )
}
