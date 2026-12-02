import { useEffect, useLayoutEffect, useRef } from 'react'

import { CursorLabel } from '@/interfaces/fx/CursorLabel'
import { MotionProvider } from '@/interfaces/fx/MotionProvider'
import { usePauseHiddenLoops } from '@/interfaces/fx/usePauseHiddenLoops'
import { trackPointer } from '@/interfaces/motion/change-screen'
import { Curtain } from '@/interfaces/motion/Curtain'
import { focusScreenTitle } from '@/interfaces/motion/focus'
import { screenLayer } from '@/interfaces/motion/screen-transition'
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
      return <ChatPage initialQuestion={route.question} start={route.start} />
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

/**
 * Al cambiar de pantalla, si el foco quedó en un elemento que ya no existe (el enlace pulsado),
 * pasa al título de la pantalla nueva: así lo anuncian los lectores de pantalla y el teclado sigue
 * desde ahí. Se mira solo la ruta, no los parámetros (un filtro del catálogo no mueve el foco).
 */
function useFocusOnScreenChange(screen: string) {
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (focusScreenTitle()) return
    // La pantalla aún carga (sin título): se reintenta unos cuadros más.
    let tries = 0
    let frame = requestAnimationFrame(function retry() {
      if (!focusScreenTitle() && ++tries < 30 && !document.querySelector('h1')) {
        frame = requestAnimationFrame(retry)
      }
    })
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [screen])
}

export function App({ services }: { services: Services }) {
  const route = useRoute()
  useFocusOnScreenChange(route.name === 'procedure' ? `procedure:${route.code}` : route.name)
  useEffect(trackPointer, [])
  usePauseHiddenLoops()
  return (
    <ServicesProvider services={services}>
      <MotionProvider>
        <Screen route={route} />
        <Curtain assistant={screenLayer(route) === 'assistant'} />
        <CursorLabel />
      </MotionProvider>
    </ServicesProvider>
  )
}
