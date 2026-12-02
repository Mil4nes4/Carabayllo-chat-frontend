import { useCallback } from 'react'

import { cursorEffectsAllowed } from '@/interfaces/fx/pointer'

/**
 * Cuánto se acerca la flecha de «Catálogo de trámites →» al cursor: una fracción de la distancia
 * a su centro, con tope (un poco más hacia adelante que hacia atrás, para que siga apuntando).
 */
export function arrowPull(
  rect: { left: number; top: number; width: number; height: number },
  x: number,
  y: number,
) {
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
  return {
    x: clamp((x - (rect.left + rect.width / 2)) * 0.12, -18, 22),
    y: clamp((y - (rect.top + rect.height / 2)) * 0.12, -10, 10),
  }
}

/**
 * Flecha magnética del enlace grande: con el puntero sobre el enlace, la flecha (`.next-arrow`)
 * se corre hacia él escribiendo `--fx` y `--fy`. Solo con mouse y sin movimiento reducido.
 */
export function useArrowPull() {
  return useCallback((link: HTMLElement | null) => {
    if (!link) return
    const move = (event: PointerEvent) => {
      const arrow = link.querySelector<HTMLElement>('.next-arrow')
      if (!arrow || !cursorEffectsAllowed()) return
      const pull = arrowPull(arrow.getBoundingClientRect(), event.clientX, event.clientY)
      arrow.style.setProperty('--fx', `${pull.x.toFixed(1)}px`)
      arrow.style.setProperty('--fy', `${pull.y.toFixed(1)}px`)
    }
    const leave = () => {
      const arrow = link.querySelector<HTMLElement>('.next-arrow')
      arrow?.style.removeProperty('--fx')
      arrow?.style.removeProperty('--fy')
    }
    link.addEventListener('pointermove', move)
    link.addEventListener('pointerleave', leave)
    return () => {
      link.removeEventListener('pointermove', move)
      link.removeEventListener('pointerleave', leave)
    }
  }, [])
}
