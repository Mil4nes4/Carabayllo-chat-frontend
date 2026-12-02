/**
 * Riel de «Los tres pasos, en detalle» en «Cómo usar»: una línea de lectura imaginaria a esta
 * altura de la ventana marca qué pasos ya se pasaron (su número se vuelve un check) y cuánto se
 * llena el riel.
 */
export const READING_LINE = 0.6

export type StepMark = 'upcoming' | 'current' | 'passed'

export interface Box {
  readonly top: number
  readonly height: number
}

/** Cuánto del riel está lleno (0 a 1): empieza cuando la caja cruza la línea y acaba al salir. */
export function railProgress(box: Box, line: number): number {
  if (box.height <= 0) return line >= box.top ? 1 : 0
  return Math.min(1, Math.max(0, (line - box.top) / box.height))
}

/**
 * Estado de cada paso. Pasado: su centro ya subió un cuarto de su alto por encima de la línea.
 * Actual: su centro está cerca de la línea. Si no, aún viene.
 */
export function stepMarks(boxes: readonly Box[], line: number): StepMark[] {
  return boxes.map(({ top, height }) => {
    const center = top + height / 2
    if (center < line - height / 4) return 'passed'
    if (Math.abs(center - line) <= height / 4 + 8) return 'current'
    return 'upcoming'
  })
}

/** ¿Cambió algún paso? Evita volver a pintar en cada evento de scroll. */
export function sameMarks(a: readonly StepMark[], b: readonly StepMark[]): boolean {
  return a.length === b.length && a.every((mark, index) => mark === b[index])
}
