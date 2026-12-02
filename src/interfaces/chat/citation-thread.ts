/** Rectángulo en coordenadas de la ventana (lo que da `getBoundingClientRect`). */
export interface Box {
  readonly left: number
  readonly top: number
  readonly right: number
  readonly bottom: number
}

export interface Thread {
  /** Trazo SVG (curva cúbica) desde la cita hasta su fuente. */
  readonly d: string
  /** Punto donde el hilo toca la fuente (ahí va el puntito). */
  readonly end: { readonly x: number; readonly y: number }
}

/** Cuánto de la fuente tiene que verse para dibujar el hilo hasta ella. */
const MIN_VISIBLE_PX = 16
/** La fuente está «a la derecha» (columna de fuentes) si empieza al menos esto más allá de la cita. */
const SIDE_GAP_PX = 24
/** Hasta dónde entra el hilo en el borde superior de un recuadro que está debajo. */
const TOP_INSET_PX = 28

const round = (value: number) => Math.round(value * 10) / 10

function width(box: Box) {
  return box.right - box.left
}

function height(box: Box) {
  return box.bottom - box.top
}

/** ¿Se ve al menos un trozo de la fuente dentro del área visible (ventana o panel con scroll)? */
export function isBoxVisible(box: Box, clip: Box): boolean {
  if (width(box) <= 0 || height(box) <= 0) return false
  const visibleWidth = Math.min(box.right, clip.right) - Math.max(box.left, clip.left)
  const visibleHeight = Math.min(box.bottom, clip.bottom) - Math.max(box.top, clip.top)
  return (
    visibleWidth >= Math.min(MIN_VISIBLE_PX, width(box)) &&
    visibleHeight >= Math.min(MIN_VISIBLE_PX, height(box))
  )
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

/**
 * Hilo desde una cita [n] hasta su fuente. Si la fuente está a la derecha (columna de fuentes),
 * sale del lado de la cita y llega al borde izquierdo del recuadro; si está debajo o encima (las
 * fuentes bajo la respuesta), baja o sube hasta el borde más cercano. Devuelve `undefined` si la
 * fuente no se ve en `clip`: en ese caso solo se resalta, sin hilo.
 */
export function citationThread(cite: Box, source: Box, clip: Box): Thread | undefined {
  if (!isBoxVisible(source, clip)) return undefined
  const citeX = (cite.left + cite.right) / 2
  const citeY = (cite.top + cite.bottom) / 2

  if (source.left >= cite.right + SIDE_GAP_PX) {
    const x1 = cite.right
    const y1 = citeY
    const x2 = source.left
    const y2 = clamp(
      citeY,
      Math.max(source.top, clip.top) + 12,
      Math.min(source.bottom, clip.bottom) - 12,
    )
    const bend = Math.max(40, (x2 - x1) * 0.45)
    return {
      d: `M${String(round(x1))} ${String(round(y1))} C ${String(round(x1 + bend))} ${String(round(y1))}, ${String(round(x2 - bend))} ${String(round(y2))}, ${String(round(x2))} ${String(round(y2))}`,
      end: { x: round(x2), y: round(y2) },
    }
  }

  const below = source.top >= cite.bottom
  const x1 = citeX
  const y1 = below ? cite.bottom : cite.top
  const x2 = source.left + Math.min(TOP_INSET_PX, width(source) / 2)
  const y2 = below ? source.top : source.bottom
  const pull = below ? 1 : -1
  return {
    d: `M${String(round(x1))} ${String(round(y1))} C ${String(round(x1))} ${String(round(y1 + 40 * pull))}, ${String(round(x2))} ${String(round(y2 - 50 * pull))}, ${String(round(x2))} ${String(round(y2))}`,
    end: { x: round(x2), y: round(y2) },
  }
}
