/** Elemento de la paginación: un número de página (desde 1) o un salto «…». */
export type PageItem = number | 'gap'

/**
 * Números que se muestran en una paginación de `total` páginas estando en `current` (desde 1):
 * siempre la primera y la última, la actual con sus vecinas y «…» donde se saltan páginas. Un
 * salto de una sola página se muestra como número (no tiene sentido «1 … 3»).
 */
export function pageItems(current: number, total: number): PageItem[] {
  if (total <= 0) return []
  const shown = new Set([1, total, current - 1, current, current + 1])
  // Cerca de los extremos se muestran tres seguidas, para que el bloque no cambie de tamaño.
  if (current <= 3) [2, 3, 4].forEach((n) => shown.add(n))
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => shown.add(n))
  const pages = [...shown].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const items: PageItem[] = []
  let previous = 0
  for (const page of pages) {
    if (page - previous === 2) items.push(previous + 1)
    else if (page - previous > 2) items.push('gap')
    items.push(page)
    previous = page
  }
  return items
}
