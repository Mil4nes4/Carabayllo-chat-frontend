import { z } from 'zod'

import type { ConversationStore, ConversationSummary } from '@/domain'

export const STORAGE_KEY = 'carabayllo-chat:conversations:v1'

const storedSchema = z.array(
  z.object({
    id: z.string(),
    token: z.string(),
    title: z.string(),
    updatedAt: z.iso.datetime(),
  }),
)

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Guarda las conversaciones en el navegador. Un valor corrupto se descarta en lugar de romper la app. */
export class LocalConversationStore implements ConversationStore {
  private readonly storage: KeyValueStorage

  constructor(storage: KeyValueStorage) {
    this.storage = storage
  }

  list(): Promise<readonly ConversationSummary[]> {
    return Promise.resolve(this.read())
  }

  get(id: string): Promise<ConversationSummary | undefined> {
    return Promise.resolve(this.read().find((conversation) => conversation.id === id))
  }

  save(conversation: ConversationSummary): Promise<void> {
    const others = this.read().filter((item) => item.id !== conversation.id)
    this.write([...others, conversation])
    return Promise.resolve()
  }

  remove(id: string): Promise<void> {
    this.write(this.read().filter((item) => item.id !== id))
    return Promise.resolve()
  }

  private read(): ConversationSummary[] {
    let raw: string | null
    try {
      raw = this.storage.getItem(STORAGE_KEY)
    } catch {
      return []
    }
    if (raw === null) return []

    let json: unknown
    try {
      json = JSON.parse(raw)
    } catch {
      return []
    }
    const parsed = storedSchema.safeParse(json)
    if (!parsed.success) return []
    return parsed.data.map((item) => ({ ...item, updatedAt: new Date(item.updatedAt) }))
  }

  private write(conversations: readonly ConversationSummary[]): void {
    const stored = conversations.map((item) => ({
      ...item,
      updatedAt: item.updatedAt.toISOString(),
    }))
    this.storage.setItem(STORAGE_KEY, JSON.stringify(stored))
  }
}
