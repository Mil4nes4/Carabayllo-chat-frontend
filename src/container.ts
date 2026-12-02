import {
  DeleteConversation,
  ListConversations,
  LoadConversation,
  RateMessage,
  SendMessage,
} from '@/application'
import { BrowseProcedures } from '@/application/browse-procedures'
import { GetQualitySummary, SendRatingFeedback } from '@/application/rating-feedback'
import { ListDocuments } from '@/application/list-documents'
import { SummarizeSourcePortals } from '@/application/summarize-sources'
import { HttpDocumentCatalog } from '@/infrastructure/http/http-document-catalog'
import { loadConfig } from '@/config'
import { HttpChatGateway } from '@/infrastructure/http/http-chat-gateway'
import { HttpQualityReport } from '@/infrastructure/http/http-quality-report'
import { LocalConversationStore } from '@/infrastructure/storage/local-conversation-store'
import { StaticProcedureCatalog } from '@/infrastructure/static/static-procedure-catalog'
import { resolveStorage } from '@/infrastructure/storage/memory-storage'

/** Raíz de composición: el único lugar que conecta los adaptadores con los casos de uso. */
export function createContainer(env: Record<string, unknown> = import.meta.env) {
  const config = loadConfig(env)
  const gateway = new HttpChatGateway({ baseUrl: config.apiUrl })
  const store = new LocalConversationStore(resolveStorage())
  const documents = new HttpDocumentCatalog(config.apiUrl)

  return {
    features: { quality: config.qualityFeatures },
    listDocuments: new ListDocuments(documents),
    summarizeSourcePortals: new SummarizeSourcePortals(documents),
    browseProcedures: new BrowseProcedures(new StaticProcedureCatalog()),
    sendMessage: new SendMessage(gateway, store),
    loadConversation: new LoadConversation(gateway, store),
    rateMessage: new RateMessage(gateway),
    sendRatingFeedback: new SendRatingFeedback(gateway),
    getQualitySummary: new GetQualitySummary(new HttpQualityReport(config.apiUrl)),
    listConversations: new ListConversations(store),
    deleteConversation: new DeleteConversation(store),
  }
}

export type Container = ReturnType<typeof createContainer>
