import { useMediaQuery } from '@/interfaces/hooks/useMediaQuery'
import { prefersReducedMotion } from '@/interfaces/motion/environment'

/** Consulta de los efectos de cursor: solo con mouse o trackpad (nunca en táctil). */
export const FINE_POINTER = '(hover: hover) and (pointer: fine)'

/** ¿Hay un puntero fino? Los efectos de cursor solo se activan con él. */
export function useFinePointer(): boolean {
  return useMediaQuery(FINE_POINTER)
}

/** ¿Se pueden usar efectos de cursor ahora mismo? (puntero fino y sin movimiento reducido). */
export function cursorEffectsAllowed(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia(FINE_POINTER).matches &&
    !prefersReducedMotion()
  )
}
