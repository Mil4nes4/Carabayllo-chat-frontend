/**
 * Frases de la tarjeta «pensando». El backend no informa en qué paso va (solo manda el texto de la
 * respuesta), así que son lo que el asistente hace en cada consulta, no un avance real: busca en
 * los documentos de la Municipalidad (TUPA y ordenanzas), mira su vigencia y cita las fuentes.
 */
export const THINKING_PHRASES = [
  'Buscando en los documentos de la Municipalidad…',
  'Revisando el TUPA y las ordenanzas…',
  'Comparando la vigencia de las normas…',
  'Ordenando las fuentes citadas…',
] as const

/** Cada cuánto cambia la frase mientras la espera es normal. */
export const PHRASE_MS = 2000
/** En la espera larga las frases cambian más despacio, como el borde. */
export const SLOW_PHRASE_MS = 3600
/** A partir de cuánto la espera se considera larga. */
export const SLOW_AFTER_MS = 12_000

export interface ThinkingState {
  /** Índice de la frase que toca mostrar. */
  readonly phrase: number
  /** La espera ya es más larga de lo normal. */
  readonly slow: boolean
}

/** Qué frase toca y si la espera ya es larga, según el tiempo transcurrido desde que se envió. */
export function thinkingState(elapsedMs: number): ThinkingState {
  const elapsed = Math.max(0, elapsedMs)
  const count = THINKING_PHRASES.length
  if (elapsed < SLOW_AFTER_MS) {
    return { phrase: Math.floor(elapsed / PHRASE_MS) % count, slow: false }
  }
  const before = Math.floor(SLOW_AFTER_MS / PHRASE_MS)
  const after = Math.floor((elapsed - SLOW_AFTER_MS) / SLOW_PHRASE_MS)
  return { phrase: (before + after) % count, slow: true }
}

/** Milisegundos hasta el próximo cambio de frase o de fase (para programar un solo temporizador). */
export function nextThinkingChange(elapsedMs: number): number {
  const elapsed = Math.max(0, elapsedMs)
  if (elapsed < SLOW_AFTER_MS) {
    const nextPhrase = PHRASE_MS - (elapsed % PHRASE_MS)
    return Math.min(nextPhrase, SLOW_AFTER_MS - elapsed)
  }
  return SLOW_PHRASE_MS - ((elapsed - SLOW_AFTER_MS) % SLOW_PHRASE_MS)
}
