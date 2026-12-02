/** ¿Pidió la persona reducir el movimiento en su sistema? */
export function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** El navegador sabe animar elementos desde el script (Web Animations API). */
export function canAnimate(): boolean {
  return 'animate' in Element.prototype
}

/** El navegador tiene la API View Transitions para cambios dentro del mismo documento. */
export function supportsViewTransitions(): boolean {
  return 'startViewTransition' in document
}

/** Hay movimiento si el navegador sabe animar y la persona no pidió reducirlo. */
export function motionAllowed(): boolean {
  return canAnimate() && !prefersReducedMotion()
}

/** El navegador sabe ligar animaciones al scroll (`animation-timeline: view()`). */
export function supportsScrollTimelines(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline: view()')
  )
}
