import type { Answer, ConversationAccess, ConversationSummary, Message, Stars } from './entities'

export interface AnswerRequest {
  readonly question: string
  readonly conversation?: ConversationAccess
}

export interface ChatGateway {
  /** Emite los fragmentos de texto y devuelve la respuesta completa al terminar. */
  streamAnswer(request: AnswerRequest, signal?: AbortSignal): AsyncGenerator<string, Answer>
  getHistory(conversation: ConversationAccess, limit?: number): Promise<readonly Message[]>
  rateAnswer(conversation: ConversationAccess, messageId: string, stars: Stars): Promise<void>
}

export interface ConversationStore {
  list(): Promise<readonly ConversationSummary[]>
  get(id: string): Promise<ConversationSummary | undefined>
  save(conversation: ConversationSummary): Promise<void>
  remove(id: string): Promise<void>
}
