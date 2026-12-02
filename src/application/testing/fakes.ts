import type {
  Answer,
  AnswerRequest,
  ChatGateway,
  ConversationAccess,
  ConversationStore,
  ConversationSummary,
  Message,
  Procedure,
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

export function buildProcedure(overrides: Partial<Procedure> = {}): Procedure {
  return {
    code: 'PA0001',
    name: 'Licencia provisional de funcionamiento para bodegas',
    kind: 'Procedimiento',
    topic: 'Negocios y publicidad',
    description: 'Permite abrir una bodega mientras se evalúa la licencia definitiva.',
    requirements: ['Solicitud con carácter de declaración jurada', 'Copia del DNI'],
    fee: { kind: 'free' },
    termDays: 2,
    approval: 'Aprobación automática',
    office: 'Subgerencia de Comercialización',
    page: 120,
    amendment: undefined,
    ...overrides,
  }
}

/** Trámites de muestra para las pruebas de interfaz (no son datos reales del TUPA). */
export const SAMPLE_PROCEDURES: readonly Procedure[] = [
  buildProcedure(),
  buildProcedure({
    code: 'PA0002',
    name: 'Matrimonio civil',
    topic: 'Registro civil y documentos',
    fee: { kind: 'amount', soles: 264.6 },
    termDays: undefined,
    approval: 'Evaluación previa',
    requirements: [],
    page: 300,
  }),
  buildProcedure({
    code: 'PA0003',
    name: 'Duplicado de sticker vehicular',
    kind: 'Servicio',
    topic: 'Transporte y mototaxis',
    fee: { kind: 'amount', soles: 14.9 },
    termDays: 5,
    approval: '',
    amendment: 'removed',
    page: 575,
  }),
  buildProcedure({
    code: 'PA0004',
    name: 'Certificado de numeración municipal',
    topic: 'Construcción',
    fee: { kind: 'amount', soles: 41.5 },
    termDays: 7,
    approval: 'Evaluación previa',
    amendment: 'modified',
    page: 80,
  }),
]
