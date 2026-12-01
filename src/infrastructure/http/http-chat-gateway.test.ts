import { describe, expect, it, vi } from 'vitest'

import type { Answer, ChatErrorCode } from '@/domain'

import { HttpChatGateway, type FetchFn } from './http-chat-gateway'

const BASE_URL = 'http://api.test/'
const CONVERSATION = { id: 'conv-1', token: 'token-1' }

const COMPLETE = {
  answer: 'Respuesta completa',
  sources: [{ document: 'TUPA.pdf', page: 3 }],
  conversation_id: 'conv-1',
  message_id: 'msg-1',
  conversation_token: 'token-1',
}

function sse(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

function streamResponse(...chunks: string[]): Response {
  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
      controller.close()
    },
  })
  return new Response(body, { status: 200, headers: { 'Content-Type': 'text/event-stream' } })
}

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

function gatewayWith(handler: FetchFn) {
  const fetch = vi.fn(handler)
  return { gateway: new HttpChatGateway({ baseUrl: BASE_URL, fetch }), fetch }
}

async function drain(
  stream: AsyncGenerator<string, Answer>,
): Promise<{ chunks: string[]; answer: Answer }> {
  const chunks: string[] = []
  for (;;) {
    const next = await stream.next()
    if (next.done) return { chunks, answer: next.value }
    chunks.push(next.value)
  }
}

describe('HttpChatGateway.streamAnswer', () => {
  it('streams deltas and returns the complete answer', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        streamResponse(
          sse('delta', { text: 'Respuesta ' }),
          sse('delta', { text: 'completa' }),
          sse('complete', COMPLETE),
        ),
      ),
    )

    const { chunks, answer } = await drain(gateway.streamAnswer({ question: 'Hola' }))

    expect(chunks).toEqual(['Respuesta ', 'completa'])
    expect(answer).toEqual({
      text: 'Respuesta completa',
      sources: [{ document: 'TUPA.pdf', page: 3 }],
      conversationId: 'conv-1',
      messageId: 'msg-1',
      conversationToken: 'token-1',
    })
  })

  it('retains repeated citations at their original positions', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        streamResponse(
          sse('complete', {
            ...COMPLETE,
            sources: [
              { document: 'TUPA.pdf', page: 3 },
              { document: 'TUPA.pdf', page: 3 },
              { document: 'TUPA.pdf', page: 4 },
            ],
          }),
        ),
      ),
    )

    const { answer } = await drain(gateway.streamAnswer({ question: 'Hola' }))

    expect(answer.sources.map((s) => s.page)).toEqual([3, 3, 4])
  })

  it('sends the question, conversation id and token', async () => {
    const { gateway, fetch } = gatewayWith(() =>
      Promise.resolve(streamResponse(sse('complete', COMPLETE))),
    )

    await drain(gateway.streamAnswer({ question: 'Hola', conversation: CONVERSATION }))

    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe('http://api.test/query/stream')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toMatchObject({ 'X-Conversation-Token': 'token-1' })
    expect(JSON.parse(init?.body as string)).toEqual({
      question: 'Hola',
      conversation_id: 'conv-1',
    })
  })

  it('omits the conversation id and token for a new conversation', async () => {
    const { gateway, fetch } = gatewayWith(() =>
      Promise.resolve(streamResponse(sse('complete', COMPLETE))),
    )

    await drain(gateway.streamAnswer({ question: 'Hola' }))

    const [, init] = fetch.mock.calls[0] ?? []
    expect(init?.headers).not.toHaveProperty('X-Conversation-Token')
    expect(JSON.parse(init?.body as string)).toEqual({ question: 'Hola' })
  })

  it.each<[number, ChatErrorCode]>([
    [403, 'forbidden'],
    [404, 'conversation_not_found'],
    [422, 'invalid_question'],
    [429, 'rate_limited'],
    [503, 'service_unavailable'],
  ])('maps HTTP %i to %s', async (status, code) => {
    const { gateway } = gatewayWith(() => Promise.resolve(jsonResponse({ detail: 'x' }, status)))

    await expect(drain(gateway.streamAnswer({ question: 'Hola' }))).rejects.toMatchObject({ code })
  })

  it('exposes Retry-After on rate limiting', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(jsonResponse({ detail: 'x' }, 429, { 'Retry-After': '60' })),
    )

    await expect(drain(gateway.streamAnswer({ question: 'Hola' }))).rejects.toMatchObject({
      code: 'rate_limited',
      retryAfterSeconds: 60,
    })
  })

  it('maps connection failures to a network error', async () => {
    const { gateway } = gatewayWith(() => Promise.reject(new TypeError('Failed to fetch')))

    await expect(drain(gateway.streamAnswer({ question: 'Hola' }))).rejects.toMatchObject({
      code: 'network',
    })
  })

  it('propagates aborts untouched', async () => {
    const abort = new DOMException('Aborted', 'AbortError')
    const { gateway } = gatewayWith(() => Promise.reject(abort))

    await expect(drain(gateway.streamAnswer({ question: 'Hola' }))).rejects.toBe(abort)
  })

  it('turns an error event after partial output into a ChatError', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        streamResponse(
          sse('delta', { text: 'Parcial' }),
          sse('error', { code: 'service_unavailable', detail: 'caído' }),
        ),
      ),
    )
    const stream = gateway.streamAnswer({ question: 'Hola' })

    expect((await stream.next()).value).toBe('Parcial')
    await expect(stream.next()).rejects.toMatchObject({ code: 'service_unavailable' })
  })

  it('fails when the stream ends without a complete event', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(streamResponse(sse('delta', { text: 'Cortado' }))),
    )

    await expect(drain(gateway.streamAnswer({ question: 'Hola' }))).rejects.toMatchObject({
      code: 'service_unavailable',
    })
  })

  it('rejects malformed events', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(streamResponse(sse('complete', { answer: 1 }))),
    )

    await expect(drain(gateway.streamAnswer({ question: 'Hola' }))).rejects.toMatchObject({
      code: 'unexpected',
    })
  })
})

describe('HttpChatGateway.getHistory', () => {
  it('returns typed messages, treating naive timestamps as UTC', async () => {
    const { gateway, fetch } = gatewayWith(() =>
      Promise.resolve(
        jsonResponse([
          { id: 'm1', role: 'user', content: 'Hola', created_at: '2026-11-29T10:00:00.123456' },
          { id: 'm2', role: 'assistant', content: 'Buen día', created_at: '2026-11-29T10:00:05Z' },
        ]),
      ),
    )

    const messages = await gateway.getHistory(CONVERSATION, 20)

    expect(fetch.mock.calls[0]?.[0]).toBe('http://api.test/conversations/conv-1?limit=20')
    expect(messages.map((m) => [m.id, m.role, m.content])).toEqual([
      ['m1', 'user', 'Hola'],
      ['m2', 'assistant', 'Buen día'],
    ])
    expect(messages[0]?.createdAt.toISOString()).toBe('2026-11-29T10:00:00.123Z')
    expect(messages[1]?.createdAt.toISOString()).toBe('2026-11-29T10:00:05.000Z')
  })

  it('defaults sources to an empty list when the backend omits them', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        jsonResponse([
          { id: 'm2', role: 'assistant', content: 'Buen día', created_at: '2026-11-29T10:00:05Z' },
        ]),
      ),
    )

    const messages = await gateway.getHistory(CONVERSATION)

    expect(messages[0]?.sources).toEqual([])
  })

  it('maps the sources of assistant messages when present', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        jsonResponse([
          {
            id: 'm2',
            role: 'assistant',
            content: 'Según el TUPA [1]',
            sources: [{ document: 'TUPA.pdf', page: 3 }],
            created_at: '2026-11-29T10:00:05Z',
          },
        ]),
      ),
    )

    const messages = await gateway.getHistory(CONVERSATION)

    expect(messages[0]?.sources).toEqual([{ document: 'TUPA.pdf', page: 3 }])
  })

  it('rejects malformed sources', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        jsonResponse([
          {
            id: 'm2',
            role: 'assistant',
            content: 'x',
            sources: [{ document: 'TUPA.pdf' }],
            created_at: '2026-11-29T10:00:05Z',
          },
        ]),
      ),
    )

    await expect(gateway.getHistory(CONVERSATION)).rejects.toBeInstanceOf(Error)
  })

  it('sends the conversation token', async () => {
    const { gateway, fetch } = gatewayWith(() => Promise.resolve(jsonResponse([])))

    await gateway.getHistory(CONVERSATION)

    expect(fetch.mock.calls[0]?.[1]?.headers).toMatchObject({ 'X-Conversation-Token': 'token-1' })
  })

  it('maps a rejected token to forbidden', async () => {
    const { gateway } = gatewayWith(() => Promise.resolve(jsonResponse({ detail: 'x' }, 403)))

    await expect(gateway.getHistory(CONVERSATION)).rejects.toMatchObject({ code: 'forbidden' })
  })
})

const PROVENANCE_RESPONSE = {
  source_url: 'https://example.org/519.pdf',
  issuing_entity: 'Municipalidad Distrital de Carabayllo',
  norm_type: 'Ordenanza municipal',
  norm_number: '519-MDC',
  published_at: '2025-12-30',
  retrieved_at: '2026-11-29',
  validity_status: 'vigente',
  treatment: 'OCR',
}

describe('HttpChatGateway source provenance', () => {
  it('maps the provenance of a source to camelCase fields', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        streamResponse(
          sse('complete', {
            ...COMPLETE,
            sources: [{ document: 'Arbitrios', page: 1, provenance: PROVENANCE_RESPONSE }],
          }),
        ),
      ),
    )

    const { answer } = await drain(gateway.streamAnswer({ question: 'Hola' }))

    expect(answer.sources).toEqual([
      {
        document: 'Arbitrios',
        page: 1,
        provenance: {
          sourceUrl: 'https://example.org/519.pdf',
          issuingEntity: 'Municipalidad Distrital de Carabayllo',
          normType: 'Ordenanza municipal',
          normNumber: '519-MDC',
          publishedAt: '2025-12-30',
          retrievedAt: '2026-11-29',
          validityStatus: 'vigente',
          treatment: 'OCR',
        },
      },
    ])
  })

  it('leaves the provenance out when the backend sends null', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        streamResponse(
          sse('complete', {
            ...COMPLETE,
            sources: [{ document: 'TUPA.pdf', page: 3, provenance: null }],
          }),
        ),
      ),
    )

    const { answer } = await drain(gateway.streamAnswer({ question: 'Hola' }))

    expect(answer.sources[0]).not.toHaveProperty('provenance')
  })

  it.each(['javascript:alert(1)', 'data:text/html,hola', 'not a url', ''])(
    'never exposes %j as a link',
    async (sourceUrl) => {
      const { gateway } = gatewayWith(() =>
        Promise.resolve(
          streamResponse(
            sse('complete', {
              ...COMPLETE,
              sources: [
                {
                  document: 'X',
                  page: 1,
                  provenance: { ...PROVENANCE_RESPONSE, source_url: sourceUrl },
                },
              ],
            }),
          ),
        ),
      )

      const { answer } = await drain(gateway.streamAnswer({ question: 'Hola' }))

      expect(answer.sources[0]?.provenance?.sourceUrl).toBeNull()
    },
  )

  it('treats an unknown validity status and missing fields as unknown', async () => {
    const { gateway } = gatewayWith(() =>
      Promise.resolve(
        jsonResponse([
          {
            id: 'm2',
            role: 'assistant',
            content: 'Según la norma [1]',
            sources: [
              {
                document: 'X',
                page: 1,
                provenance: { validity_status: 'otra-cosa', norm_number: '1-MDC' },
              },
            ],
            created_at: '2026-11-29T10:00:05Z',
          },
        ]),
      ),
    )

    const messages = await gateway.getHistory(CONVERSATION)

    expect(messages[0]?.sources[0]?.provenance).toEqual({
      sourceUrl: null,
      issuingEntity: null,
      normType: null,
      normNumber: '1-MDC',
      publishedAt: null,
      retrievedAt: null,
      validityStatus: null,
      treatment: null,
    })
  })
})

describe('HttpChatGateway.rateAnswer', () => {
  it('posts the stars with the conversation token', async () => {
    const { gateway, fetch } = gatewayWith(() =>
      Promise.resolve(jsonResponse({ message_id: 'msg-1', stars: 4 }, 201)),
    )

    await gateway.rateAnswer(CONVERSATION, 'msg-1', 4)

    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe('http://api.test/messages/msg-1/rating')
    expect(init?.headers).toMatchObject({ 'X-Conversation-Token': 'token-1' })
    expect(JSON.parse(init?.body as string)).toEqual({ stars: 4 })
  })

  it.each<[number, ChatErrorCode]>([
    [404, 'message_not_found'],
    [409, 'already_rated'],
    [422, 'invalid_rating'],
  ])('maps HTTP %i to %s', async (status, code) => {
    const { gateway } = gatewayWith(() => Promise.resolve(jsonResponse({ detail: 'x' }, status)))

    await expect(gateway.rateAnswer(CONVERSATION, 'msg-1', 4)).rejects.toMatchObject({ code })
  })
})
