import { useEffect, useRef } from 'react'

import { cursorEffectsAllowed } from '@/interfaces/fx/pointer'
import { SignpostArt } from '@/interfaces/illustrations/StateArt'

import { signLean } from './not-found'

// Tras este tiempo sin mover el mouse, los letreros vuelven a su vaivén de siempre.
const IDLE_MS = 2200

/**
 * Poste de la página 404 cuyos letreros se inclinan hacia el cursor (solo con mouse o trackpad
 * y sin movimiento reducido). Un solo cálculo por cuadro (rAF) y solo la propiedad `rotate`:
 * el vaivén existente (`transform`) se pausa mientras se sigue al cursor.
 */
export function LeaningSignpost({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    if (!box) return
    let frame = 0
    let idle = 0
    let pointer = { x: 0, y: 0 }

    const signs = () => Array.from(box.querySelectorAll<SVGGElement>('.la-sign'))
    const apply = () => {
      frame = 0
      const rect = box.getBoundingClientRect()
      const dx = pointer.x - (rect.left + rect.width / 2)
      const dy = pointer.y - (rect.top + rect.height * 0.35)
      signs().forEach((sign, index) => {
        // El primer letrero apunta a la derecha; el segundo, a la izquierda.
        const lean = signLean(dx, dy, index === 0 ? 1 : -1)
        sign.style.setProperty('--lean', `${lean.toFixed(1)}deg`)
      })
    }
    const rest = () => {
      box.classList.remove('is-following')
      for (const sign of signs()) sign.style.removeProperty('--lean')
    }
    const move = (event: PointerEvent) => {
      if (!cursorEffectsAllowed()) return
      pointer = { x: event.clientX, y: event.clientY }
      box.classList.add('is-following')
      window.clearTimeout(idle)
      idle = window.setTimeout(rest, IDLE_MS)
      if (!frame) frame = requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.clearTimeout(idle)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} className="nf-signpost">
      <SignpostArt className={className} />
    </div>
  )
}
