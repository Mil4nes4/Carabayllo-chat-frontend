/** Nombre de cada calificación, de 1 a 5 estrellas. */
export const RATING_NOTES = ['Mala', 'Regular', 'Aceptable', 'Buena', 'Muy buena'] as const

export const RATING_PROMPT = 'Califica la respuesta'
export const RATING_THANKS = 'Gracias por tu calificación'

/**
 * Texto junto a las estrellas: la invitación, la vista previa de la estrella bajo el cursor o con
 * el foco («4 de 5 · Buena») o el agradecimiento una vez calificada.
 */
export function ratingLabel(preview: number | undefined, rated: boolean): string {
  if (rated) return RATING_THANKS
  if (preview === undefined || preview < 1 || preview > RATING_NOTES.length) return RATING_PROMPT
  return `${String(preview)} de 5 · ${RATING_NOTES[preview - 1] ?? ''}`
}

/** Desde cuántos caracteres restantes se avisa cuánto queda. */
const REMAINING_NOTICE = 100
/** Fracción del límite desde la que el anillo cambia a color de advertencia. */
const WARN_FRACTION = 0.9

export interface CharRing {
  /** Parte del límite ya usada, de 0 a 1 (avance del anillo). */
  readonly progress: number
  /** Queda poco: el anillo se pinta con el color de advertencia. */
  readonly warn: boolean
  /** Aviso de texto (vacío mientras queda bastante sitio). */
  readonly notice: string
}

/** Anillo de caracteres del comentario de «¿Qué faltó?». */
export function charRing(length: number, max: number): CharRing {
  const used = Math.min(Math.max(length, 0), max)
  const remaining = max - used
  return {
    progress: max > 0 ? used / max : 1,
    warn: used > max * WARN_FRACTION,
    notice:
      remaining < REMAINING_NOTICE
        ? `${String(remaining)} ${remaining === 1 ? 'carácter disponible' : 'caracteres disponibles'}`
        : '',
  }
}

/**
 * Espera del aviso de límite de consultas cuando el backend no manda `Retry-After` (la misma del
 * prototipo).
 */
export const DEFAULT_RETRY_SECONDS = 8

export interface Countdown {
  /** Segundos enteros que faltan (lo que muestra el anillo). */
  readonly remaining: number
  /** Parte de la espera ya cumplida, de 0 a 1. */
  readonly progress: number
  readonly done: boolean
}

/** Cuenta regresiva del aviso de límite de consultas. */
export function countdown(totalSeconds: number, elapsedMs: number): Countdown {
  const total = Math.max(0, totalSeconds)
  if (total === 0) return { remaining: 0, progress: 1, done: true }
  const elapsed = Math.min(Math.max(elapsedMs, 0) / 1000, total)
  const remaining = Math.ceil(total - elapsed)
  return { remaining, progress: elapsed / total, done: remaining === 0 }
}
