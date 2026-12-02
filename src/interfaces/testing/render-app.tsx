import { BrowseProcedures } from '@/application/browse-procedures'
import { ListDocuments } from '@/application/list-documents'
import { GetQualitySummary, SendRatingFeedback } from '@/application/rating-feedback'
import { SummarizeSourcePortals } from '@/application/summarize-sources'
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
  FakeQualityReport,
  InMemoryConversationStore,
  SAMPLE_PROCEDURES,
} from '@/application/testing/fakes'
import { ServicesProvider } from '@/interfaces/ServicesProvider'
import type { Services } from '@/interfaces/services'

export interface TestEnvironment {
  readonly gateway: FakeChatGateway
  readonly store: InMemoryConversationStore
  readonly quality: FakeQualityReport
  readonly services: Services
}

export function createTestEnvironment({ quality = false } = {}): TestEnvironment {
  const gateway = new FakeChatGateway()
  const store = new InMemoryConversationStore()
  const report = new FakeQualityReport()
  const services: Services = {
    features: { quality },
    sendRatingFeedback: new SendRatingFeedback(gateway),
    getQualitySummary: new GetQualitySummary(report),
    listDocuments: new ListDocuments({
      list: () => Promise.resolve({ items: [], nextOffset: null }),
    }),
    summarizeSourcePortals: new SummarizeSourcePortals({
      list: () => Promise.resolve({ items: [], nextOffset: null }),
    }),
    sendMessage: new SendMessage(gateway, store),
    loadConversation: new LoadConversation(gateway, store),
    rateMessage: new RateMessage(gateway),
    browseProcedures: new BrowseProcedures({ load: () => Promise.resolve(SAMPLE_PROCEDURES) }),
    listConversations: new ListConversations(store),
    deleteConversation: new DeleteConversation(store),
  }
  return { gateway, store, quality: report, services }
}

export function renderWithServices(ui: ReactNode, environment = createTestEnvironment()) {
  return {
    environment,
    ...render(<ServicesProvider services={environment.services}>{ui}</ServicesProvider>),
  }
}
