import { useSyncExternalStore } from 'react'

/** Pantallas de la aplicación. La URL es la única fuente de verdad de la pantalla activa. */
export type Route =
  | { readonly name: 'home' }
  | { readonly name: 'chat'; readonly question?: string }
  | { readonly name: 'catalog'; readonly topic?: string }
  | { readonly name: 'procedure'; readonly code: string }
  | { readonly name: 'offices' }
  | { readonly name: 'how-to' }
  | { readonly name: 'validity' }
  | { readonly name: 'sources' }
  | { readonly name: 'quality' }
  | { readonly name: 'not-found' }

const STATIC_PATHS = {
  '/': 'home',
  '/chat': 'chat',
  '/tramites': 'catalog',
  '/sedes': 'offices',
  '/como-usar': 'how-to',
  '/vigencia': 'validity',
  '/fuentes': 'sources',
  '/calidad': 'quality',
} as const

export function parseRoute(pathname: string, search = ''): Route {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const params = new URLSearchParams(search)

  const procedure = /^\/tramites\/([A-Za-z0-9-]+)$/.exec(path)
  if (procedure?.[1]) return { name: 'procedure', code: procedure[1] }

  const name = (STATIC_PATHS as Record<string, (typeof STATIC_PATHS)[keyof typeof STATIC_PATHS]>)[
    path
  ]
  switch (name) {
    case undefined:
      return { name: 'not-found' }
    case 'chat': {
      const question = params.get('pregunta')?.trim()
      return question ? { name, question } : { name }
    }
    case 'catalog': {
      const topic = params.get('tema')?.trim()
      return topic ? { name, topic } : { name }
    }
    default:
      return { name }
  }
}

export function routeHref(route: Route): string {
  switch (route.name) {
    case 'home':
      return '/'
    case 'chat':
      return route.question ? `/chat?${new URLSearchParams({ pregunta: route.question })}` : '/chat'
    case 'catalog':
      return route.topic ? `/tramites?${new URLSearchParams({ tema: route.topic })}` : '/tramites'
    case 'procedure':
      return `/tramites/${encodeURIComponent(route.code)}`
    case 'offices':
      return '/sedes'
    case 'how-to':
      return '/como-usar'
    case 'validity':
      return '/vigencia'
    case 'sources':
      return '/fuentes'
    case 'quality':
      return '/calidad'
    case 'not-found':
      return '/404'
  }
}

const NAVIGATION_EVENT = 'carabayllo:navigate'

function subscribe(callback: () => void) {
  window.addEventListener('popstate', callback)
  window.addEventListener(NAVIGATION_EVENT, callback)
  return () => {
    window.removeEventListener('popstate', callback)
    window.removeEventListener(NAVIGATION_EVENT, callback)
  }
}

function currentLocation() {
  return window.location.pathname + window.location.search
}

/** Cambia de pantalla sin recargar. `replace` evita dejar la URL actual en el historial. */
export function navigate(to: Route | string, { replace = false } = {}) {
  const href = typeof to === 'string' ? to : routeHref(to)
  if (href === currentLocation()) return
  if (replace) window.history.replaceState(null, '', href)
  else window.history.pushState(null, '', href)
  window.dispatchEvent(new Event(NAVIGATION_EVENT))
  if (!replace) window.scrollTo({ top: 0 })
}

/** Ruta activa; se actualiza con `navigate` y con los botones atrás/adelante del navegador. */
export function useRoute(): Route {
  const location = useSyncExternalStore(subscribe, currentLocation)
  const url = new URL(location, window.location.origin)
  return parseRoute(url.pathname, url.search)
}
