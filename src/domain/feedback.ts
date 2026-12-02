import type { Stars } from './entities'

/** Motivos que la persona puede marcar cuando una respuesta recibe 1 o 2 estrellas. */
export const RATING_REASONS = [
  'incorrect',
  'outdated',
  'unanswered',
  'confusing',
  'missing_source',
] as const

export type RatingReason = (typeof RATING_REASONS)[number]

export const RATING_REASON_LABEL: Record<RatingReason, string> = {
  incorrect: 'Dato incorrecto',
  outdated: 'Dato desactualizado',
  unanswered: 'No respondió mi pregunta',
  confusing: 'Confuso',
  missing_source: 'Faltó la fuente',
}

export const MAX_FEEDBACK_COMMENT = 500

/** Calificaciones a partir de las cuales se pregunta qué faltó. */
export const LOW_RATING_LIMIT = 2

export function isRatingReason(value: string): value is RatingReason {
  return (RATING_REASONS as readonly string[]).includes(value)
}

export interface RatingFeedback {
  readonly reason: RatingReason
  readonly comment?: string | undefined
}

export interface StarCount {
  readonly stars: Stars
  readonly count: number
}

export interface LowRatedAnswer {
  readonly question: string
  readonly stars: Stars
  readonly reason: RatingReason | undefined
  readonly comment: string | undefined
  readonly ratedAt: Date
}

export interface UnansweredQuestion {
  readonly question: string
  readonly count: number
  readonly lastAskedAt: Date
}

/** Resumen de calidad de las respuestas en los últimos días. */
export interface QualitySummary {
  readonly days: number
  readonly questions: number
  readonly rated: number
  readonly averageStars: number | undefined
  readonly lowRated: number
  readonly noInformation: number
  readonly outOfScope: number
  readonly distribution: readonly StarCount[]
  readonly worst: readonly LowRatedAnswer[]
  readonly unanswered: readonly UnansweredQuestion[]
}

export type QualityErrorCode = 'unauthorized' | 'disabled' | 'unavailable'

export class QualityError extends Error {
  readonly code: QualityErrorCode

  constructor(code: QualityErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'QualityError'
    this.code = code
  }
}

export interface QualityReport {
  summary(days: number, accessKey: string, signal?: AbortSignal): Promise<QualitySummary>
}
