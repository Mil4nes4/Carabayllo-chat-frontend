import { describe, expect, it } from 'vitest'

import { ChatError, MAX_QUESTION_LENGTH, type Answer } from '@/domain'

import { SendMessage } from './send-message'
import { buildAnswer, FakeChatGateway, InMemoryConversationStore } from './testing/fakes'

const NOW = new Date('2026-11-29T12:00:00Z')

async function run(
  stream: AsyncGenerator<string, Answer>,
): Promise<{ chunks: string[]; answer: Answer }> {
  const chunks: string[] = []
  for (;;) {
    const next = await stream.next()
    if (next.done) return { chunks, answer: next.value }
    chunks.push(next.value)
  }
}

function setup() {
  const gateway = new FakeChatGateway()
  const store = new InMemoryConversationStore()
  const useCase = new SendMessage(gateway, store, () => NOW)
  return { gateway, store, useCase }
}

describe('SendMessage', () => {
  it('streams the chunks and returns the final answer', async () => {
    const { useCase } = setup()

    const { chunks, answer } = await run(
      useCase.execute({ question: 'Horario de la municipalidad' }),
    )

    expect(chunks).toEqual(['Respuesta ', 'completa'])
    expect(answer).toEqual(buildAnswer())
  })

  it('trims the question before sending it', async () => {
    const { gateway, useCase } = setup()

    await run(useCase.execute({ question: '  ¿Cómo pago arbitrios?  ' }))

    expect(gateway.requests[0]?.question).toBe('¿Cómo pago arbitrios?')
  })

  it('sends the conversation access when continuing a conversation', async () => {
    const { gateway, useCase } = setup()
    const conversation = { id: 'conv-1', token: 'token-1' }

    await run(useCase.execute({ question: '¿Y el predial?', conversation }))

    expect(gateway.requests[0]?.conversation).toEqual(conversation)
  })

  it('saves a new conversation titled with the first question', async () => {
    const { store, useCase } = setup()

    await run(useCase.execute({ question: 'Licencia de funcionamiento' }))

    expect(await store.get('conv-1')).toEqual({
      id: 'conv-1',
      token: 'token-1',
      title: 'Licencia de funcionamiento',
      updatedAt: NOW,
    })
  })

  it('keeps the original title when the conversation already exists', async () => {
    const { store, useCase } = setup()
    await store.save({ id: 'conv-1', token: 'old', title: 'Primer tema', updatedAt: new Date(0) })

    await run(useCase.execute({ question: 'Otra pregunta' }))

    expect(await store.get('conv-1')).toMatchObject({
      title: 'Primer tema',
      token: 'token-1',
      updatedAt: NOW,
    })
  })

  it('truncates long titles', async () => {
    const { store, useCase } = setup()

    await run(useCase.execute({ question: 'a'.repeat(100) }))

    const saved = await store.get('conv-1')
    expect(saved?.title).toHaveLength(60)
    expect(saved?.title.endsWith('…')).toBe(true)
  })

  it.each(['', '   \n '])('rejects an empty question (%j)', async (question) => {
    const { useCase } = setup()

    await expect(run(useCase.execute({ question }))).rejects.toMatchObject({
      code: 'invalid_question',
    })
  })

  it('rejects a question over the maximum length', async () => {
    const { gateway, useCase } = setup()

    const result = run(useCase.execute({ question: 'a'.repeat(MAX_QUESTION_LENGTH + 1) }))

    await expect(result).rejects.toBeInstanceOf(ChatError)
    expect(gateway.requests).toHaveLength(0)
  })

  it('does not save the conversation when the stream fails', async () => {
    const { gateway, store, useCase } = setup()
    gateway.streamError = new ChatError('service_unavailable', 'caído')

    await expect(run(useCase.execute({ question: 'hola' }))).rejects.toMatchObject({
      code: 'service_unavailable',
    })
    expect(await store.list()).toHaveLength(0)
  })

  it('still returns the answer when the conversation cannot be saved locally', async () => {
    const { store, useCase } = setup()
    store.save = () => Promise.reject(new Error('QuotaExceededError'))

    const { answer } = await run(useCase.execute({ question: 'hola' }))

    expect(answer).toEqual(buildAnswer())
  })
})
