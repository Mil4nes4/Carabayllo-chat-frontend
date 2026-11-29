import { ChatError, isStars, type ChatGateway, type ConversationAccess } from '@/domain'

export class RateMessage {
  private readonly gateway: ChatGateway

  constructor(gateway: ChatGateway) {
    this.gateway = gateway
  }

  async execute(conversation: ConversationAccess, messageId: string, stars: number): Promise<void> {
    if (!isStars(stars)) {
      throw new ChatError('invalid_rating', 'La calificación debe ser un número entero de 1 a 5.')
    }
    await this.gateway.rateAnswer(conversation, messageId, stars)
  }
}
