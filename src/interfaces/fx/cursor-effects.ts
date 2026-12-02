import { useCallback } from 'react'

import { cursorEffectsAllowed } from '@/interfaces/fx/pointer'

const px = (value: number) => `${String(value)}px`

/**
 * Efectos que siguen al puntero (ronda 9). Solo escriben variables CSS en el elemento, sin
 * volver a pintar React: el estilo (`styles/fx.css`) decide qué hacer con ellas. Con táctil o
 * con movimiento reducido no hacen nada (ver `cursorEffectsAllowed`).
 */

/** Desplazamiento magnético en píxeles, según dónde está el puntero dentro del botón. */
export function magneticOffset(
  rect: { left: number; top: number; width: number; height: number },
  x: number,
  y: number,
  strength: number,
) {
  const dx = (x - (rect.left + rect.width / 2)) / (rect.width / 2 || 1)
  const dy = (y - (rect.top + rect.height / 2)) / (rect.height / 2 || 1)
  const clamp = (value: number) => Math.max(-1, Math.min(1, value))
  return { x: clamp(dx) * strength, y: clamp(dy) * strength * 0.6 }
}

/** Inclinación 3D (grados) de una tarjeta según el punto del puntero, hasta `max` grados. */
export function tiltAngles(
  rect: { width: number; height: number },
  x: number,
  y: number,
  max: number,
) {
  const rx = (0.5 - y / (rect.height || 1)) * 2 * max
  const ry = (x / (rect.width || 1) - 0.5) * 2 * max
  return { rx, ry }
}

/**
 * Botón magnético: se acerca al puntero hasta `strength` px (clase `fx-magnet`). La etiqueta
 * interior con clase `fx-magnet-label` se mueve un poco menos, para dar profundidad.
 */
export function useMagnetic(strength = 6) {
  return useCallback(
    (element: HTMLElement | null) => {
      if (!element) return
      const move = (event: PointerEvent) => {
        if (!cursorEffectsAllowed()) return
        const rect = element.getBoundingClientRect()
        const offset = magneticOffset(rect, event.clientX, event.clientY, strength)
        element.style.setProperty('--ix', `${offset.x.toFixed(1)}px`)
        element.style.setProperty('--iy', `${offset.y.toFixed(1)}px`)
        element.style.setProperty('--mx', px(event.clientX - rect.left))
        element.style.setProperty('--my', px(event.clientY - rect.top))
      }
      const leave = () => {
        element.style.removeProperty('--ix')
        element.style.removeProperty('--iy')
      }
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', leave)
      return () => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', leave)
      }
    },
    [strength],
  )
}

/**
 * Luz que sigue al puntero en una tarjeta (borde y fondo, clase `fx-light`) y, con `tilt`, una
 * inclinación 3D leve (clase `fx-tilt`). Sirve también en un contenedor: con `shared` la luz se
 * reparte a todas las tarjetas `.fx-light` de adentro (la «luz de borde» del catálogo).
 */
export function useCardLight({
  tilt = 0,
  shared = false,
}: { tilt?: number; shared?: boolean } = {}) {
  return useCallback(
    (element: HTMLElement | null) => {
      if (!element) return
      const move = (event: PointerEvent) => {
        if (!cursorEffectsAllowed()) return
        if (shared) {
          element.classList.add('is-lit')
          for (const card of element.querySelectorAll<HTMLElement>('.fx-light')) {
            const rect = card.getBoundingClientRect()
            card.style.setProperty('--mx', px(event.clientX - rect.left))
            card.style.setProperty('--my', px(event.clientY - rect.top))
          }
          return
        }
        const rect = element.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        element.style.setProperty('--mx', px(x))
        element.style.setProperty('--my', px(y))
        if (tilt > 0) {
          const angles = tiltAngles(rect, x, y, tilt)
          element.classList.add('is-tilting')
          element.style.setProperty('--rx', `${angles.rx.toFixed(2)}deg`)
          element.style.setProperty('--ry', `${angles.ry.toFixed(2)}deg`)
        }
      }
      const leave = () => {
        element.classList.remove('is-tilting', 'is-lit')
        element.style.removeProperty('--rx')
        element.style.removeProperty('--ry')
      }
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', leave)
      return () => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', leave)
      }
    },
    [tilt, shared],
  )
}
