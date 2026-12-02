/**
 * Cuánto se ha bajado en la página, de 0 (arriba) a 1 (al final): llena el anillo de «Volver
 * arriba». Si la página no tiene scroll, se da por recorrida.
 */
export function scrollProgress(scrollY: number, scrollHeight: number, viewport: number): number {
  const max = scrollHeight - viewport
  if (max <= 0) return 1
  return Math.max(0, Math.min(1, scrollY / max))
}
