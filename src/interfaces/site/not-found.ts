/** Inclinación máxima de un letrero hacia el cursor, en grados. */
export const MAX_SIGN_LEAN = 12

/**
 * Inclinación (grados) de un letrero del poste de la página 404 hacia el cursor. `dx` y `dy`
 * son la distancia del cursor al centro del poste; `side` es hacia dónde apunta el letrero
 * (1, derecha; -1, izquierda). El letrero gira la mitad del ángulo y nunca más de 12°; si el
 * cursor queda detrás de la punta, se toma una distancia mínima para que no dé la vuelta.
 */
export function signLean(dx: number, dy: number, side: 1 | -1): number {
  const angle =
    side > 0 ? Math.atan2(dy, Math.max(dx, 60)) : Math.atan2(-dy, Math.max(-dx, 60))
  const degrees = (angle * 180) / Math.PI / 2
  return Math.max(-MAX_SIGN_LEAN, Math.min(MAX_SIGN_LEAN, degrees))
}

/** Dirección pedida tal como se leería (`%20` → espacio); si no se puede decodificar, tal cual. */
export function requestedPath(pathname: string): string {
  try {
    return decodeURIComponent(pathname)
  } catch {
    return pathname
  }
}
