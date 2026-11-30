import { ChatError, type ChatErrorCode } from '@/domain'

export type RequestKind = 'query' | 'history' | 'rating'

const MESSAGES: Record<ChatErrorCode, string> = {
  invalid_question: 'La consulta no es válida. Revisa el texto e inténtalo de nuevo.',
  invalid_rating: 'La calificación no es válida.',
  conversation_not_found: 'La conversación ya no existe. Inicia una nueva consulta.',
  forbidden: 'No tienes acceso a esta conversación. Inicia una nueva consulta.',
  message_not_found: 'La respuesta que intentas calificar ya no existe.',
  already_rated: 'Ya calificaste esta respuesta.',
  rate_limited: 'Hiciste demasiadas consultas seguidas.',
  service_unavailable:
    'El asistente no está disponible en este momento. Inténtalo en unos minutos.',
  network: 'No se pudo conectar con el servidor. Revisa tu conexión.',
  unexpected: 'Ocurrió un error inesperado. Inténtalo de nuevo.',
}

export function chatError(
  code: ChatErrorCode,
  options: { cause?: unknown; retryAfterSeconds?: number } = {},
): ChatError {
  return new ChatError(code, MESSAGES[code], options)
}

export function codeForStatus(status: number, kind: RequestKind): ChatErrorCode {
  switch (status) {
    case 403:
      return 'forbidden'
    case 404:
      return kind === 'rating' ? 'message_not_found' : 'conversation_not_found'
    case 409:
      return 'already_rated'
    case 413:
      return 'invalid_question'
    case 422:
      return kind === 'rating' ? 'invalid_rating' : 'invalid_question'
    case 429:
      return 'rate_limited'
    default:
      return status >= 500 || status === 408 ? 'service_unavailable' : 'unexpected'
  }
}

export function errorFromResponse(response: Response, kind: RequestKind): ChatError {
  const code = codeForStatus(response.status, kind)
  const retryAfter = parseRetryAfter(response.headers.get('Retry-After'))
  return chatError(
    code,
    code === 'rate_limited' && retryAfter !== undefined ? { retryAfterSeconds: retryAfter } : {},
  )
}

/** Retry-After puede ser un número de segundos o una fecha HTTP. */
export function parseRetryAfter(value: string | null, now: Date = new Date()): number | undefined {
  if (value === null || value.trim() === '') return undefined
  const seconds = Number(value)
  if (Number.isFinite(seconds)) return seconds > 0 ? Math.ceil(seconds) : undefined
  const date = Date.parse(value)
  if (Number.isNaN(date)) return undefined
  const wait = Math.ceil((date - now.getTime()) / 1000)
  return wait > 0 ? wait : undefined
}

/** Códigos de error que el backend emite dentro del flujo SSE. */
export function codeForStreamError(code: string): ChatErrorCode {
  switch (code) {
    case 'conversation_not_found':
      return 'conversation_not_found'
    case 'service_unavailable':
      return 'service_unavailable'
    case 'rate_limited':
      return 'rate_limited'
    default:
      return 'unexpected'
  }
}
