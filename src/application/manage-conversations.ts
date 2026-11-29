import type { ConversationStore, ConversationSummary } from '@/domain'

export class ListConversations {
  private readonly store: ConversationStore

  constructor(store: ConversationStore) {
    this.store = store
  }

  /** Más recientes primero. */
  async execute(): Promise<readonly ConversationSummary[]> {
    const conversations = await this.store.list()
    return [...conversations].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
  }
}

export class DeleteConversation {
  private readonly store: ConversationStore

  constructor(store: ConversationStore) {
    this.store = store
  }

  async execute(conversationId: string): Promise<void> {
    await this.store.remove(conversationId)
  }
}
