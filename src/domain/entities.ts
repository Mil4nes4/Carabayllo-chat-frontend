export type MessageRole = 'user' | 'assistant'

export const VALIDITY_STATUSES = ['vigente', 'no_verificado', 'desplazada', 'derogada'] as const

export type ValidityStatus = (typeof VALIDITY_STATUSES)[number]

/** Origen verificable de un documento; todo dato desconocido es `null`. Las fechas van como AAAA-MM-DD. */
export interface Provenance {
  readonly sourceUrl: string | null
  readonly issuingEntity: string | null
  readonly normType: string | null
  readonly normNumber: string | null
  readonly publishedAt: string | null
  readonly retrievedAt: string | null
  readonly validityStatus: ValidityStatus | null
  readonly treatment: string | null
}

export interface Source {
  readonly document: string
  readonly page: number
  /** Ausente si el documento se ingirió sin manifiesto de procedencia. */
  readonly provenance?: Provenance
}

export interface Message {
  readonly id: string
  readonly role: MessageRole
  readonly content: string
  readonly createdAt: Date
  /** Fuentes de una respuesta del asistente, en el orden de las citas [1], [2]… del texto. */
  readonly sources: readonly Source[]
}

export interface Answer {
  readonly text: string
  readonly sources: readonly Source[]
  readonly conversationId: string
  readonly messageId: string
  readonly conversationToken: string
}

/** Acceso a una conversación del backend: el token se emite al responder y es obligatorio después. */
export interface ConversationAccess {
  readonly id: string
  readonly token: string
}

/** Conversación guardada en el dispositivo para poder retomarla desde la barra lateral. */
export interface ConversationSummary extends ConversationAccess {
  readonly title: string
  readonly updatedAt: Date
}

export const RATING_VALUES = [1, 2, 3, 4, 5] as const

export type Stars = (typeof RATING_VALUES)[number]

export function isStars(value: number): value is Stars {
  return (RATING_VALUES as readonly number[]).includes(value)
}

export const MAX_QUESTION_LENGTH = 2000
