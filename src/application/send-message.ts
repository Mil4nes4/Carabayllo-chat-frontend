import {
  ChatError,
  MAX_QUESTION_LENGTH,
  type Answer,
  type ChatGateway,
  type ConversationAccess,
  type ConversationStore,
} from '@/domain'

const TITLE_MAX_LENGTH = 60

export interface SendMessageInput {
  readonly question: string
  readonly conversation?: ConversationAccess | undefined
  readonly signal?: AbortSignal | undefined
}

export class SendMessage {
  private readonly gateway: ChatGateway
  private readonly store: ConversationStore
  private readonly now: () => Date

  constructor(gateway: ChatGateway, store: ConversationStore, now: () => Date = () => new Date()) {
    this.gateway = gateway
    this.store = store
    this.now = now
  }

  /** Emite los fragmentos de la respuesta y devuelve la respuesta completa al terminar. */
  async *execute(input: SendMessageInput): AsyncGenerator<string, Answer> {
    const question = input.question.trim()
    if (question.length === 0) {
      throw new ChatError('invalid_question', 'La consulta no puede estar vacía.')
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      throw new ChatError(
        'invalid_question',
        `La consulta no puede superar los ${String(MAX_QUESTION_LENGTH)} caracteres.`,
      )
    }

    const answer = yield* this.gateway.streamAnswer(
      { question, ...(input.conversation && { conversation: input.conversation }) },
      input.signal,
    )

    // Guardar el historial local es secundario: si falla, la respuesta ya recibida no se pierde.
    await this.remember(answer, question).catch(() => undefined)
    return answer
  }

  private async remember(answer: Answer, question: string): Promise<void> {
    const existing = await this.store.get(answer.conversationId)
    await this.store.save({
      id: answer.conversationId,
      token: answer.conversationToken,
      title: existing?.title ?? toTitle(question),
      updatedAt: this.now(),
    })
  }
}

function toTitle(question: string): string {
  const singleLine = question.replace(/\s+/g, ' ')
  return singleLine.length <= TITLE_MAX_LENGTH
    ? singleLine
    : `${singleLine.slice(0, TITLE_MAX_LENGTH - 1).trimEnd()}…`
}
