import type {
  Answer,
  AnswerRequest,
  ChatGateway,
  ConversationAccess,
  ConversationStore,
  ConversationSummary,
  Message,
  Stars,
} from '@/domain'

export function buildAnswer(overrides: Partial<Answer> = {}): Answer {
  return {
    text: 'Respuesta completa',
    sources: [{ document: 'TUPA.pdf', page: 3 }],
    conversationId: 'conv-1',
    messageId: 'msg-1',
    conversationToken: 'token-1',
    ...overrides,
  }
}

export class FakeChatGateway implements ChatGateway {
  readonly requests: AnswerRequest[] = []
  readonly ratings: { conversation: ConversationAccess; messageId: string; stars: Stars }[] = []
  chunks: readonly string[] = ['Respuesta ', 'completa']
  answer: Answer = buildAnswer()
  history: readonly Message[] = []
  historyError: Error | undefined
  streamError: Error | undefined
  lastSignal: AbortSignal | undefined

  // eslint-disable-next-line @typescript-eslint/require-await
  async *streamAnswer(
    request: AnswerRequest,
    signal?: AbortSignal,
  ): AsyncGenerator<string, Answer> {
    this.requests.push(request)
    this.lastSignal = signal
    for (const chunk of this.chunks) yield chunk
    if (this.streamError) throw this.streamError
    return this.answer
  }

  getHistory(): Promise<readonly Message[]> {
    return this.historyError ? Promise.reject(this.historyError) : Promise.resolve(this.history)
  }

  rateAnswer(conversation: ConversationAccess, messageId: string, stars: Stars): Promise<void> {
    this.ratings.push({ conversation, messageId, stars })
    return Promise.resolve()
  }
}

export class InMemoryConversationStore implements ConversationStore {
  private readonly items = new Map<string, ConversationSummary>()

  list(): Promise<readonly ConversationSummary[]> {
    return Promise.resolve([...this.items.values()])
  }

  get(id: string): Promise<ConversationSummary | undefined> {
    return Promise.resolve(this.items.get(id))
  }

  save(conversation: ConversationSummary): Promise<void> {
    this.items.set(conversation.id, conversation)
    return Promise.resolve()
  }

  remove(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}
