/**
 * Lógica de los efectos de la ficha del trámite (ronda 9): avance de la lista para llevar,
 * cuándo ofrecer «Leer completo» y cuántos cuadritos dibujar para el plazo.
 */

/** Avance de la lista: cuántos requisitos están listos y si ya está todo. */
export function checklistProgress(checked: readonly boolean[]) {
  const total = checked.length
  const done = checked.filter(Boolean).length
  const complete = total > 0 && done === total
  return {
    done,
    total,
    complete,
    label: complete ? 'Todo listo para presentar.' : `${String(done)} de ${String(total)} listos`,
  }
}

/** Líneas que se ven de cada requisito antes de ofrecer «Leer completo». */
export const READ_MORE_LINES = 3

/**
 * ¿El requisito pasa de `lines` líneas? Recibe la altura total del texto (`scrollHeight`) y la
 * altura de una línea en píxeles. Deja un margen de 0,3 líneas para no ofrecer «Leer completo» por
 * un redondeo de subpíxeles.
 */
export function needsReadMore(
  scrollHeight: number,
  lineHeight: number,
  lines = READ_MORE_LINES,
): boolean {
  if (!(lineHeight > 0) || !(scrollHeight > 0)) return false
  return scrollHeight / lineHeight > lines + 0.3
}

/** Como mucho se dibujan estos cuadritos; el resto se resume con «+N». */
export const MAX_TERM_SQUARES = 10
/** Con plazos mayores los cuadritos ya no ayudan a leer el dato: no se dibujan. */
export const MAX_TERM_WITH_SQUARES = 30

/** Cuadritos del plazo (uno por día hábil) y cuántos días quedan fuera del dibujo. */
export function termSquares(days: number | undefined): { squares: number; extra: number } {
  if (days === undefined || !Number.isInteger(days) || days <= 0 || days > MAX_TERM_WITH_SQUARES) {
    return { squares: 0, extra: 0 }
  }
  const squares = Math.min(days, MAX_TERM_SQUARES)
  return { squares, extra: days - squares }
}
