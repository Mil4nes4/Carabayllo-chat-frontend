import { useCallback } from 'react'

import { cursorEffectsAllowed } from '@/interfaces/fx/pointer'
import { prefersReducedMotion } from '@/interfaces/motion/environment'

/** A partir de esta apertura el cajón queda abierto y sale la polilla. */
export const DRAWER_OPEN_AT = 0.85
/** Apertura con la que el cajón «se asoma» al aparecer, para invitar a acercar el cursor. */
export const DRAWER_PEEK = 0.35

/**
 * Cuánto se abre el cajón (0 a 1) según la distancia en píxeles del cursor al centro del
 * archivador: cerrado a más de 330 px, abierto del todo a menos de 70 px.
 */
export function drawerOpening(distance: number): number {
  return Math.max(0, Math.min(1, 1 - (distance - 70) / 260))
}

/**
 * Archivador de «sin resultados»: escribe `--open` (0 a 1) en el elemento y le pone `is-open`
 * cuando se abre del todo. Con mouse, el cajón se abre al acercar el cursor (y se asoma un poco
 * al aparecer); con táctil se abre solo al verse; con movimiento reducido, ya está abierto.
 */
export function useDrawerOpening() {
  return useCallback((element: HTMLElement | null) => {
    if (!element) return
    let open = false
    const set = (value: number) => {
      element.style.setProperty('--open', value.toFixed(3))
      if (value >= DRAWER_OPEN_AT && !open) {
        open = true
        element.classList.add('is-open')
      }
    }
    if (prefersReducedMotion()) {
      set(1)
      return
    }

    const fine = cursorEffectsAllowed()
    let timer: ReturnType<typeof setTimeout> | undefined
    const onSeen = () => {
      timer = setTimeout(
        () => {
          if (!fine) set(1)
          else if (!open) set(DRAWER_PEEK)
        },
        fine ? 600 : 500,
      )
    }
    let observer: IntersectionObserver | undefined
    if (typeof IntersectionObserver === 'undefined') onSeen()
    else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return
          observer?.disconnect()
          onSeen()
        },
        { threshold: 0.4 },
      )
      observer.observe(element)
    }

    let frame = 0
    let last: PointerEvent | undefined
    const move = (event: PointerEvent) => {
      last = event
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!last) return
        const rect = element.getBoundingClientRect()
        const distance = Math.hypot(
          last.clientX - (rect.left + rect.width / 2),
          last.clientY - (rect.top + rect.height / 2),
        )
        element.classList.add('is-moving')
        set(Math.max(open ? 1 : 0, drawerOpening(distance)))
      })
    }
    if (fine) window.addEventListener('pointermove', move, { passive: true })

    return () => {
      observer?.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
    }
  }, [])
}
