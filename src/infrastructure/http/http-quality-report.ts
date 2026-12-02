import {
  isRatingReason,
  isStars,
  QualityError,
  type QualityReport,
  type QualitySummary,
  type Stars,
} from '@/domain'

import { qualitySummarySchema } from './schemas'

const KEY_HEADER = 'X-Quality-Key'

export type FetchFn = (input: string, init?: RequestInit) => Promise<Response>

function toStars(value: number): Stars {
  if (!isStars(value)) throw new RangeError('Calificación fuera de rango')
  return value
}

/** Resumen de calidad del backend. Requiere una clave que el backend define en su configuración. */
export class HttpQualityReport implements QualityReport {
  private readonly baseUrl: string
  private readonly fetchFn: FetchFn

  constructor(baseUrl: string, fetchFn?: FetchFn) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.fetchFn = fetchFn ?? ((input, init) => fetch(input, init))
  }

  async summary(days: number, accessKey: string, signal?: AbortSignal): Promise<QualitySummary> {
    let response: Response
    try {
      response = await this.fetchFn(`${this.baseUrl}/quality/summary?days=${String(days)}`, {
        headers: { [KEY_HEADER]: accessKey },
        ...(signal && { signal }),
      })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      throw new QualityError('unavailable', 'No se pudo conectar con el servidor.', {
        cause: error,
      })
    }
    if (response.status === 401 || response.status === 403) {
      throw new QualityError('unauthorized', 'La clave de acceso no es válida.')
    }
    if (response.status === 404) {
      throw new QualityError('disabled', 'El panel de calidad no está activado en el servidor.')
    }
    if (!response.ok) {
      throw new QualityError('unavailable', 'El resumen no está disponible en este momento.')
    }

    const data = qualitySummarySchema.parse(await response.json())
    return {
      days: data.days,
      questions: data.questions,
      rated: data.rated,
      averageStars: data.average_stars ?? undefined,
      lowRated: data.low_rated,
      noInformation: data.no_information,
      outOfScope: data.out_of_scope,
      distribution: data.distribution.map(({ stars, count }) => ({ stars: toStars(stars), count })),
      worst: data.worst.map((item) => ({
        question: item.question,
        stars: toStars(item.stars),
        reason: item.reason !== null && isRatingReason(item.reason) ? item.reason : undefined,
        comment: item.comment ?? undefined,
        ratedAt: new Date(item.rated_at),
      })),
      unanswered: data.unanswered.map((item) => ({
        question: item.question,
        count: item.count,
        lastAskedAt: new Date(item.last_asked_at),
      })),
    }
  }
}
