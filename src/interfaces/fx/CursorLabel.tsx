import { useEffect, useRef } from 'react'

import { cursorEffectsAllowed } from '@/interfaces/fx/pointer'

const OFFSET_X = 14
const OFFSET_Y = 18

/**
 * Etiqueta que acompaña al cursor sobre los elementos con `data-cursor` («Abrir ficha», «Ver en
 * grande», «Ir al catálogo»). No reemplaza al cursor del sistema ni al nombre accesible del
 * enlace: es decorativa (`aria-hidden`) y solo aparece con mouse o trackpad y sin movimiento
 * reducido. Sigue al puntero con un leve retraso en `requestAnimationFrame` y solo mueve
 * `translate` (más `opacity` y `scale` al aparecer).
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const label = ref.current
    if (!label) return
    const text = label.firstElementChild as HTMLElement
    let target: Element | null = null
    let x = -100
    let y = -100
    let goalX = -100
    let goalY = -100
    let frame = 0

    const step = () => {
      x += (goalX - x) * 0.22
      y += (goalY - y) * 0.22
      label.style.setProperty('--cx', `${x.toFixed(1)}px`)
      label.style.setProperty('--cy', `${y.toFixed(1)}px`)
      frame =
        Math.abs(goalX - x) > 0.3 || Math.abs(goalY - y) > 0.3 ? requestAnimationFrame(step) : 0
    }
    const hide = () => {
      label.classList.remove('is-visible')
      target = null
    }
    const over = (event: PointerEvent) => {
      const found =
        event.target instanceof Element ? event.target.closest('[data-cursor]') : null
      if (!found || event.pointerType === 'touch' || !cursorEffectsAllowed()) {
        if (target) hide()
        return
      }
      if (found === target) return
      target = found
      text.textContent = found.getAttribute('data-cursor') ?? ''
      if (!label.classList.contains('is-visible')) {
        x = goalX = event.clientX + OFFSET_X
        y = goalY = event.clientY + OFFSET_Y
        step()
      }
      label.classList.add('is-visible')
    }
    const move = (event: PointerEvent) => {
      if (!target) return
      goalX = event.clientX + OFFSET_X
      goalY = event.clientY + OFFSET_Y
      if (!frame) frame = requestAnimationFrame(step)
    }
    document.addEventListener('pointerover', over)
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerdown', hide)
    window.addEventListener('blur', hide)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])

  return (
    <div ref={ref} className="cursor-label" aria-hidden="true">
      <span />
      <span className="cursor-label-arrow">→</span>
    </div>
  )
}
