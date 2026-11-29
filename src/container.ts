import {
  DeleteConversation,
  ListConversations,
  LoadConversation,
  RateMessage,
  SendMessage,
} from '@/application'
import { loadConfig } from '@/config'
import { HttpChatGateway } from '@/infrastructure/http/http-chat-gateway'
import { LocalConversationStore } from '@/infrastructure/storage/local-conversation-store'

/** Raíz de composición: el único lugar que conecta los adaptadores con los casos de uso. */
export function createContainer(env: Record<string, unknown> = import.meta.env) {
  const config = loadConfig(env)
  const gateway = new HttpChatGateway({ baseUrl: config.apiUrl })
  const store = new LocalConversationStore(window.localStorage)

  return {
    sendMessage: new SendMessage(gateway, store),
    loadConversation: new LoadConversation(gateway, store),
    rateMessage: new RateMessage(gateway),
    listConversations: new ListConversations(store),
    deleteConversation: new DeleteConversation(store),
  }
}

export type Container = ReturnType<typeof createContainer>
