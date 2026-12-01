import { SourcesPage } from '@/interfaces/pages/SourcesPage'
import { ChatPage } from '@/interfaces/pages/ChatPage'
import { ServicesProvider } from '@/interfaces/ServicesProvider'
import type { Services } from '@/interfaces/services'

export function App({ services }: { services: Services }) {
  return (
    <ServicesProvider services={services}>
      {window.location.pathname.replace(/\/$/, '') === '/fuentes' ? <SourcesPage /> : <ChatPage />}
    </ServicesProvider>
  )
}
