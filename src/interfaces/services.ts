import { createContext, useContext } from 'react'
import type { ListDocuments } from '@/application/list-documents'

import type {
  DeleteConversation,
  ListConversations,
  LoadConversation,
  RateMessage,
  SendMessage,
} from '@/application'

/** Casos de uso que la interfaz necesita. El contenedor de la app los construye y los inyecta. */
export interface Services {
  readonly listDocuments: ListDocuments
  readonly sendMessage: SendMessage
  readonly loadConversation: LoadConversation
  readonly rateMessage: RateMessage
  readonly listConversations: ListConversations
  readonly deleteConversation: DeleteConversation
}

export const ServicesContext = createContext<Services | undefined>(undefined)

export function useServices(): Services {
  const services = useContext(ServicesContext)
  if (!services) throw new Error('useServices debe usarse dentro de ServicesProvider')
  return services
}
