import { FileText, List, MousePointerClick, Search } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { cursorEffectsAllowed } from '@/interfaces/fx/pointer'

const OFFSET_X = 14
const OFFSET_Y = 18

/** Ícono de la etiqueta según la acción (`data-cursor-icon`); sin dirección, para no sugerir «siguiente». */
export type CursorIcon = 'zoom' | 'sheet' | 'list' | 'click'

const ICONS: Record<CursorIcon, typeof Search> = {
  zoom: Search,
  sheet: FileText,
  list: List,
  click: MousePointerClick,
}

function iconOf(element: Element): CursorIcon {
  const value = element.getAttribute('data-cursor-icon')
  return value !== null && value in ICONS ? (value as CursorIcon) : 'click'
}

/**
 * Etiqueta que acompaña al cursor sobre los elementos con `data-cursor` («Clic para abrir la
 * ficha», «Clic para ver en grande»…), con un ícono pequeño según `data-cursor-icon` (lupa,
 * documento, lista o, para cualquier otro uso, un clic). No reemplaza al cursor del sistema ni al nombre accesible del
 * enlace: es decorativa (`aria-hidden`) y solo aparece con mouse o trackpad y sin movimiento
 * reducido. Sigue al puntero con un leve retraso en `requestAnimationFrame` y solo mueve
 * `translate` (más `opacity` y `scale` al aparecer).
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const label = ref.current
    if (!label) return
    const text = label.querySelector<HTMLElement>('.cursor-label-text')
    if (!text) return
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
      const found = event.target instanceof Element ? event.target.closest('[data-cursor]') : null
      if (!found || event.pointerType === 'touch' || !cursorEffectsAllowed()) {
        if (target) hide()
        return
      }
      if (found === target) return
      target = found
      text.textContent = found.getAttribute('data-cursor') ?? ''
      label.dataset.icon = iconOf(found)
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
    <div ref={ref} className="cursor-label" data-icon="click" aria-hidden="true">
      {(Object.keys(ICONS) as CursorIcon[]).map((name) => {
        const Icon = ICONS[name]
        return (
          <Icon
            key={name}
            size={14}
            strokeWidth={2}
            data-for={name}
            className="cursor-label-icon"
          />
        )
      })}
      <span className="cursor-label-text" />
    </div>
  )
}
