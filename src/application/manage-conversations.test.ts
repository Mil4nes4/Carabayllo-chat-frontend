import { describe, expect, it } from 'vitest'

import { DeleteConversation, ListConversations } from './manage-conversations'
import { InMemoryConversationStore } from './testing/fakes'

describe('conversation management', () => {
  it('lists the most recent conversations first', async () => {
    const store = new InMemoryConversationStore()
    await store.save({ id: 'old', token: 't', title: 'Antigua', updatedAt: new Date('2026-11-01') })
    await store.save({ id: 'new', token: 't', title: 'Nueva', updatedAt: new Date('2026-11-29') })
    await store.save({ id: 'mid', token: 't', title: 'Media', updatedAt: new Date('2026-11-15') })

    const result = await new ListConversations(store).execute()

    expect(result.map((c) => c.id)).toEqual(['new', 'mid', 'old'])
  })

  it('deletes a conversation', async () => {
    const store = new InMemoryConversationStore()
    await store.save({ id: 'c1', token: 't', title: 'Tema', updatedAt: new Date() })

    await new DeleteConversation(store).execute('c1')

    expect(await store.list()).toHaveLength(0)
  })
})
