import { describe, expect, it } from 'vitest'

import { ChatError, type Message } from '@/domain'

import { LoadConversation } from './load-conversation'
import { FakeChatGateway, InMemoryConversationStore } from './testing/fakes'

const MESSAGES: Message[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'Hola',
    createdAt: new Date('2026-11-29T10:00:00Z'),
    sources: [],
  },
  {
    id: 'm2',
    role: 'assistant',
    content: 'Buen día',
    createdAt: new Date('2026-11-29T10:00:05Z'),
    sources: [],
  },
]

async function setup() {
  const gateway = new FakeChatGateway()
  const store = new InMemoryConversationStore()
  await store.save({ id: 'conv-1', token: 't', title: 'Hola', updatedAt: new Date() })
  return { gateway, store, useCase: new LoadConversation(gateway, store) }
}

describe('LoadConversation', () => {
  it('returns the history of a stored conversation', async () => {
    const { gateway, useCase } = await setup()
    gateway.history = MESSAGES

    expect(await useCase.execute('conv-1')).toEqual(MESSAGES)
  })

  it('fails when the conversation is not stored on the device', async () => {
    const { useCase } = await setup()

    await expect(useCase.execute('missing')).rejects.toMatchObject({
      code: 'conversation_not_found',
    })
  })

  it.each(['conversation_not_found', 'forbidden'] as const)(
    'removes the conversation from the device on %s',
    async (code) => {
      const { gateway, store, useCase } = await setup()
      gateway.historyError = new ChatError(code, 'rechazado')

      await expect(useCase.execute('conv-1')).rejects.toMatchObject({ code })
      expect(await store.get('conv-1')).toBeUndefined()
    },
  )

  it('keeps the conversation when the failure is temporary', async () => {
    const { gateway, store, useCase } = await setup()
    gateway.historyError = new ChatError('network', 'sin conexión')

    await expect(useCase.execute('conv-1')).rejects.toMatchObject({ code: 'network' })
    expect(await store.get('conv-1')).toBeDefined()
  })
})
