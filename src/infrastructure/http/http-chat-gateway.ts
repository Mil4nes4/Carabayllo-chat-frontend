import type { z } from 'zod'

import type {
  Answer,
  AnswerRequest,
  ChatError,
  ChatGateway,
  ConversationAccess,
  Message,
  Source,
  Stars,
  ValidityStatus,
} from '@/domain'
import { VALIDITY_STATUSES } from '@/domain'

import { chatError, codeForStreamError, errorFromResponse, type RequestKind } from './errors'
import {
  deltaEventSchema,
  errorEventSchema,
  historySchema,
  queryResponseSchema,
  type sourceSchema,
} from './schemas'
import { parseServerSentEvents } from './sse'

const TOKEN_HEADER = 'X-Conversation-Token'
const DEFAULT_HISTORY_LIMIT = 50

export type FetchFn = (input: string, init?: RequestInit) => Promise<Response>

export interface HttpChatGatewayOptions {
  readonly baseUrl: string
  readonly fetch?: FetchFn
}

export class HttpChatGateway implements ChatGateway {
  private readonly baseUrl: string
  private readonly fetchFn: FetchFn

  constructor(options: HttpChatGatewayOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '')
    this.fetchFn = options.fetch ?? ((input, init) => fetch(input, init))
  }

  async *streamAnswer(
    request: AnswerRequest,
    signal?: AbortSignal,
  ): AsyncGenerator<string, Answer> {
    const response = await this.send(
      '/query/stream',
      {
        method: 'POST',
        headers: {
          ...this.jsonHeaders(request.conversation),
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          question: request.question,
          ...(request.conversation && { conversation_id: request.conversation.id }),
        }),
        ...(signal && { signal }),
      },
      'query',
    )
    if (!response.body) throw chatError('unexpected')

    for await (const event of parseServerSentEvents(response.body)) {
      switch (event.event) {
        case 'delta':
          yield this.parse(deltaEventSchema, event.data).text
          break
        case 'complete':
          return toAnswer(this.parse(queryResponseSchema, event.data))
        case 'error':
          throw chatError(codeForStreamError(this.parse(errorEventSchema, event.data).code))
        default:
          break
      }
    }
    // El flujo terminó sin evento `complete`: la respuesta quedó cortada.
    throw chatError('service_unavailable')
  }

  async getHistory(
    conversation: ConversationAccess,
    limit = DEFAULT_HISTORY_LIMIT,
  ): Promise<readonly Message[]> {
    const response = await this.send(
      `/conversations/${encodeURIComponent(conversation.id)}?limit=${String(limit)}`,
      { method: 'GET', headers: this.jsonHeaders(conversation) },
      'history',
    )
    const messages = this.parse(historySchema, await this.readJson(response))
    return messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      createdAt: toDate(message.created_at),
      sources: message.sources.map(toSource),
    }))
  }

  async rateAnswer(
    conversation: ConversationAccess,
    messageId: string,
    stars: Stars,
  ): Promise<void> {
    await this.send(
      `/messages/${encodeURIComponent(messageId)}/rating`,
      {
        method: 'POST',
        headers: this.jsonHeaders(conversation),
        body: JSON.stringify({ stars }),
      },
      'rating',
    )
  }

  private jsonHeaders(conversation?: ConversationAccess): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(conversation && { [TOKEN_HEADER]: conversation.token }),
    }
  }

  private async send(path: string, init: RequestInit, kind: RequestKind): Promise<Response> {
    let response: Response
    try {
      response = await this.fetchFn(`${this.baseUrl}${path}`, init)
    } catch (error) {
      if (isAbort(error)) throw error
      throw chatError('network', { cause: error })
    }
    if (!response.ok) throw errorFromResponse(response, kind)
    return response
  }

  private async readJson(response: Response): Promise<unknown> {
    try {
      return await response.json()
    } catch (error) {
      throw chatError('unexpected', { cause: error })
    }
  }

  private parse<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
    const value: unknown = typeof input === 'string' ? safeJsonParse(input) : input
    const result = schema.safeParse(value)
    if (!result.success) throw unexpected(result.error)
    return result.data
  }
}

function unexpected(cause: unknown): ChatError {
  return chatError('unexpected', { cause })
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function toAnswer(response: z.output<typeof queryResponseSchema>): Answer {
  return {
    text: response.answer,
    sources: uniqueSources(response.sources).map(toSource),
    conversationId: response.conversation_id,
    messageId: response.message_id,
    conversationToken: response.conversation_token,
  }
}

type ApiSource = z.output<typeof sourceSchema>

function toSource(source: ApiSource): Source {
  const provenance = source.provenance
  return {
    document: source.document,
    page: source.page,
    ...(provenance && {
      provenance: {
        sourceUrl: httpUrl(provenance.source_url),
        issuingEntity: provenance.issuing_entity ?? null,
        normType: provenance.norm_type ?? null,
        normNumber: provenance.norm_number ?? null,
        publishedAt: provenance.published_at ?? null,
        retrievedAt: provenance.retrieved_at ?? null,
        validityStatus: validityStatus(provenance.validity_status),
        treatment: provenance.treatment ?? null,
      },
    }),
  }
}

/** Solo se enlazan URL http(s): el valor viene del servidor y se usa como destino de un enlace. */
function httpUrl(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const { protocol } = new URL(value)
    return protocol === 'https:' || protocol === 'http:' ? value : null
  } catch {
    return null
  }
}

function validityStatus(value: string | null | undefined): ValidityStatus | null {
  return VALIDITY_STATUSES.find((status) => status === value) ?? null
}

function uniqueSources<T extends { document: string; page: number }>(sources: T[]): T[] {
  const seen = new Set<string>()
  return sources.filter((source) => {
    const key = `${source.document}#${String(source.page)}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** El backend puede enviar fechas sin zona horaria; se interpretan como UTC. */
function toDate(value: string): Date {
  return new Date(/(Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}Z`)
}
