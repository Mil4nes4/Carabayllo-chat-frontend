import type { ChatGateway, ConversationStore, Message } from '@/domain'
import { ChatError } from '@/domain'

export class LoadConversation {
  private readonly gateway: ChatGateway
  private readonly store: ConversationStore

  constructor(gateway: ChatGateway, store: ConversationStore) {
    this.gateway = gateway
    this.store = store
  }

  async execute(conversationId: string): Promise<readonly Message[]> {
    const conversation = await this.store.get(conversationId)
    if (!conversation) {
      throw new ChatError(
        'conversation_not_found',
        'La conversación no existe en este dispositivo.',
      )
    }
    try {
      return await this.gateway.getHistory(conversation)
    } catch (error) {
      // Si el backend ya no reconoce la conversación, se elimina del dispositivo.
      if (
        error instanceof ChatError &&
        ['conversation_not_found', 'forbidden'].includes(error.code)
      ) {
        await this.store.remove(conversationId)
      }
      throw error
    }
  }
}
