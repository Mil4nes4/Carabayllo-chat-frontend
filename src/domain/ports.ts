import type {
  Provenance,
  Answer,
  ConversationAccess,
  ConversationSummary,
  Message,
  Stars,
} from './entities'
import type { RatingFeedback } from './feedback'

export interface AnswerRequest {
  readonly question: string
  readonly conversation?: ConversationAccess
}

export interface CatalogDocument {
  readonly title: string
  readonly provenance: Provenance | null
}

export interface DocumentPage {
  readonly items: readonly CatalogDocument[]
  readonly nextOffset: number | null
}

export interface DocumentCatalog {
  list(search: string, offset: number, signal: AbortSignal): Promise<DocumentPage>
}

export interface ChatGateway {
  /** Emite los fragmentos de texto y devuelve la respuesta completa al terminar. */
  streamAnswer(request: AnswerRequest, signal?: AbortSignal): AsyncGenerator<string, Answer>
  getHistory(conversation: ConversationAccess, limit?: number): Promise<readonly Message[]>
  rateAnswer(conversation: ConversationAccess, messageId: string, stars: Stars): Promise<void>
  /** Agrega el motivo (y un comentario opcional) a una calificación ya enviada. */
  sendRatingFeedback(
    conversation: ConversationAccess,
    messageId: string,
    feedback: RatingFeedback,
  ): Promise<void>
}

export interface ConversationStore {
  list(): Promise<readonly ConversationSummary[]>
  get(id: string): Promise<ConversationSummary | undefined>
  save(conversation: ConversationSummary): Promise<void>
  remove(id: string): Promise<void>
}
