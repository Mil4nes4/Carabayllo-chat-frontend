import { ChatPage } from '@/interfaces/pages/ChatPage'
import { CatalogPage } from '@/interfaces/pages/site/CatalogPage'
import { HomePage } from '@/interfaces/pages/site/HomePage'
import { HowToPage, OfficesPage, ValidityPage } from '@/interfaces/pages/site/InfoPages'
import { NotFoundPage } from '@/interfaces/pages/site/NotFoundPage'
import { ProcedurePage } from '@/interfaces/pages/site/ProcedurePage'
import { QualityPage } from '@/interfaces/pages/site/QualityPage'
import { SourcesPage } from '@/interfaces/pages/SourcesPage'
import { useRoute, type Route } from '@/interfaces/routing/routes'
import { ServicesProvider } from '@/interfaces/ServicesProvider'
import { useServices, type Services } from '@/interfaces/services'

function Screen({ route }: { route: Route }) {
  const { features } = useServices()
  switch (route.name) {
    case 'home':
      return <HomePage />
    case 'chat':
      return <ChatPage initialQuestion={route.question} />
    case 'catalog':
      return <CatalogPage topic={route.topic} />
    case 'procedure':
      return <ProcedurePage key={route.code} code={route.code} />
    case 'offices':
      return <OfficesPage />
    case 'how-to':
      return <HowToPage />
    case 'validity':
      return <ValidityPage />
    case 'sources':
      return <SourcesPage />
    case 'quality':
      return features.quality ? <QualityPage /> : <NotFoundPage />
    case 'not-found':
      return <NotFoundPage />
  }
}

export function App({ services }: { services: Services }) {
  const route = useRoute()
  return (
    <ServicesProvider services={services}>
      <Screen route={route} />
    </ServicesProvider>
  )
}
