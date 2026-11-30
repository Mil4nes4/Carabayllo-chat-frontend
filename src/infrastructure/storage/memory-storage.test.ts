import { afterEach, describe, expect, it, vi } from 'vitest'

import { LocalConversationStore } from './local-conversation-store'
import { MemoryStorage, resolveStorage } from './memory-storage'

describe('resolveStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('uses localStorage when it works', () => {
    expect(resolveStorage()).toBe(window.localStorage)
  })

  it('falls back to memory when localStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })

    expect(resolveStorage()).toBeInstanceOf(MemoryStorage)
  })
})

describe('LocalConversationStore with unreliable storage', () => {
  it('reads as empty when getItem throws', async () => {
    const store = new LocalConversationStore({
      getItem: () => {
        throw new DOMException('blocked', 'SecurityError')
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    })

    expect(await store.list()).toEqual([])
  })
})
