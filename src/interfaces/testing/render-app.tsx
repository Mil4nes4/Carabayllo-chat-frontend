import { BrowseProcedures } from '@/application/browse-procedures'
import { ListDocuments } from '@/application/list-documents'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'

import {
  DeleteConversation,
  ListConversations,
  LoadConversation,
  RateMessage,
  SendMessage,
} from '@/application'
import {
  FakeChatGateway,
  InMemoryConversationStore,
  SAMPLE_PROCEDURES,
} from '@/application/testing/fakes'
import { ServicesProvider } from '@/interfaces/ServicesProvider'
import type { Services } from '@/interfaces/services'

export interface TestEnvironment {
  readonly gateway: FakeChatGateway
  readonly store: InMemoryConversationStore
  readonly services: Services
}

export function createTestEnvironment(): TestEnvironment {
  const gateway = new FakeChatGateway()
  const store = new InMemoryConversationStore()
  const services: Services = {
    listDocuments: new ListDocuments({
      list: () => Promise.resolve({ items: [], nextOffset: null }),
    }),
    sendMessage: new SendMessage(gateway, store),
    loadConversation: new LoadConversation(gateway, store),
    rateMessage: new RateMessage(gateway),
    browseProcedures: new BrowseProcedures({ load: () => Promise.resolve(SAMPLE_PROCEDURES) }),
    listConversations: new ListConversations(store),
    deleteConversation: new DeleteConversation(store),
  }
  return { gateway, store, services }
}

export function renderWithServices(ui: ReactNode, environment = createTestEnvironment()) {
  return {
    environment,
    ...render(<ServicesProvider services={environment.services}>{ui}</ServicesProvider>),
  }
}
