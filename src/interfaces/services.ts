import { createContext, useContext } from 'react'
import type { BrowseProcedures } from '@/application/browse-procedures'
import type { ListDocuments } from '@/application/list-documents'
import type { GetQualitySummary, SendRatingFeedback } from '@/application/rating-feedback'
import type { SummarizeSourcePortals } from '@/application/summarize-sources'

import type {
  DeleteConversation,
  ListConversations,
  LoadConversation,
  RateMessage,
  SendMessage,
} from '@/application'

/** Casos de uso que la interfaz necesita. El contenedor de la app los construye y los inyecta. */
export interface Features {
  /** «¿Qué faltó?» en las respuestas mal calificadas y el panel de calidad en /calidad. */
  readonly quality: boolean
}

export interface Services {
  readonly features: Features
  readonly listDocuments: ListDocuments
  readonly summarizeSourcePortals: SummarizeSourcePortals
  readonly browseProcedures: BrowseProcedures
  readonly sendMessage: SendMessage
  readonly loadConversation: LoadConversation
  readonly rateMessage: RateMessage
  readonly sendRatingFeedback: SendRatingFeedback
  readonly getQualitySummary: GetQualitySummary
  readonly listConversations: ListConversations
  readonly deleteConversation: DeleteConversation
}

export const ServicesContext = createContext<Services | undefined>(undefined)

export function useServices(): Services {
  const services = useContext(ServicesContext)
  if (!services) throw new Error('useServices debe usarse dentro de ServicesProvider')
  return services
}
