import { beforeEach, describe, expect, it } from 'vitest'

import type { ConversationSummary } from '@/domain'

import {
  LocalConversationStore,
  STORAGE_KEY,
  type KeyValueStorage,
} from './local-conversation-store'

class MemoryStorage implements KeyValueStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }
}

const FIRST: ConversationSummary = {
  id: 'c1',
  token: 't1',
  title: 'Arbitrios',
  updatedAt: new Date('2026-11-29T10:00:00.000Z'),
}

describe('LocalConversationStore', () => {
  let storage: MemoryStorage
  let store: LocalConversationStore

  beforeEach(() => {
    storage = new MemoryStorage()
    store = new LocalConversationStore(storage)
  })

  it('starts empty', async () => {
    expect(await store.list()).toEqual([])
    expect(await store.get('c1')).toBeUndefined()
  })

  it('saves and retrieves a conversation with its date', async () => {
    await store.save(FIRST)

    expect(await store.get('c1')).toEqual(FIRST)
    expect(await store.list()).toEqual([FIRST])
  })

  it('replaces a conversation that already exists', async () => {
    await store.save(FIRST)
    await store.save({ ...FIRST, token: 't2', title: 'Nuevo título' })

    const all = await store.list()
    expect(all).toHaveLength(1)
    expect(all[0]).toMatchObject({ token: 't2', title: 'Nuevo título' })
  })

  it('removes only the requested conversation', async () => {
    await store.save(FIRST)
    await store.save({ ...FIRST, id: 'c2' })

    await store.remove('c1')

    expect((await store.list()).map((c) => c.id)).toEqual(['c2'])
  })

  it('persists across store instances', async () => {
    await store.save(FIRST)

    expect(await new LocalConversationStore(storage).get('c1')).toEqual(FIRST)
  })

  it.each(['not json', '{"a":1}', '[{"id":1}]'])('ignores corrupt data (%s)', async (raw) => {
    storage.setItem(STORAGE_KEY, raw)

    expect(await store.list()).toEqual([])
  })

  it('recovers from corrupt data on the next save', async () => {
    storage.setItem(STORAGE_KEY, 'not json')

    await store.save(FIRST)

    expect(await store.list()).toEqual([FIRST])
  })
})
