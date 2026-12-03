import { useSyncExternalStore } from 'react'

import type { ProcedureOrder } from '@/application/browse-procedures'
import { changeScreen } from '@/interfaces/motion/change-screen'

/** Pantallas de la aplicación. La URL es la única fuente de verdad de la pantalla activa. */
export type Route =
  | { readonly name: 'home' }
  | { readonly name: 'chat'; readonly question?: string }
  | {
      readonly name: 'catalog'
      readonly topic?: string
      /** Texto del buscador (`?buscar=`). */
      readonly query?: string
      /** Orden de la lista; el de por nombre no va en la URL. */
      readonly order?: Exclude<ProcedureOrder, 'name'>
      /** «Ocultar eliminados por la Ord. 535» (`?ocultar=eliminados`). */
      readonly hideRemoved?: boolean
    }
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

/* ---------- Estado del catálogo en la URL ---------- */

// Orden de la lista como se escribe en la URL (en castellano, legible al compartir el enlace).
const ORDER_PARAMS = {
  cheapest: 'menor-costo',
  priciest: 'mayor-costo',
  fastest: 'menor-plazo',
} as const satisfies Record<Exclude<ProcedureOrder, 'name'>, string>

type CatalogRoute = Extract<Route, { name: 'catalog' }>

/**
 * Tema, búsqueda, orden y «Ocultar eliminados» viven en la URL: así se conservan al volver de una
 * ficha (con el botón Atrás o con el enlace «Trámites») y se pueden compartir.
 */
function parseCatalog(params: URLSearchParams): CatalogRoute {
  const topic = params.get('tema')?.trim()
  const query = params.get('buscar')
  const orderParam = params.get('orden')
  const order = (Object.keys(ORDER_PARAMS) as (keyof typeof ORDER_PARAMS)[]).find(
    (key) => ORDER_PARAMS[key] === orderParam,
  )
  return {
    name: 'catalog',
    ...(topic ? { topic } : {}),
    ...(query?.trim() ? { query } : {}),
    ...(order ? { order } : {}),
    ...(params.get('ocultar') === 'eliminados' ? { hideRemoved: true } : {}),
  }
}

function catalogHref(route: CatalogRoute): string {
  const params = new URLSearchParams()
  if (route.topic) params.set('tema', route.topic)
  if (route.query?.trim()) params.set('buscar', route.query)
  if (route.order) params.set('orden', ORDER_PARAMS[route.order])
  if (route.hideRemoved) params.set('ocultar', 'eliminados')
  const search = params.toString()
  return search ? `/tramites?${search}` : '/tramites'
}

/** `/preguntar` tenía su propia pantalla; los enlaces viejos siguen funcionando y van al chat. */
const LEGACY_CHAT_PATH = '/preguntar'

export function parseRoute(pathname: string, search = ''): Route {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const params = new URLSearchParams(search)

  // Dirección antigua de la pantalla inicial con fotos: ahora es el chat de siempre.
  if (path === LEGACY_CHAT_PATH) return { name: 'chat' }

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
    case 'catalog':
      return parseCatalog(params)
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
      return catalogHref(route)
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

function currentLocation() {
  return window.location.pathname + window.location.search
}

function routeOf(href: string): Route {
  const url = new URL(href, window.location.origin)
  return parseRoute(url.pathname, url.search)
}

// Última ubicación que se mostró: al pulsar Atrás, la URL ya cambió y hace falta saber de dónde se
// viene para elegir la transición.
let shownLocation: string | undefined

function announce(href: string) {
  shownLocation = href
  window.dispatchEvent(new Event(NAVIGATION_EVENT))
}

/* ---------- Posición de lectura ---------- */

function scrollOf(state: unknown): number | undefined {
  if (typeof state !== 'object' || state === null || !('scrollY' in state)) return undefined
  return typeof state.scrollY === 'number' ? state.scrollY : undefined
}

/** Guarda en la entrada actual del historial hasta dónde se había leído. */
function rememberScroll() {
  const state: unknown = window.history.state
  const base = typeof state === 'object' && state !== null ? state : {}
  window.history.replaceState({ ...base, scrollY: window.scrollY }, '')
}

/* ---------- Botones Atrás y Adelante del navegador ---------- */

function handlePopState(event: PopStateEvent) {
  const toHref = currentLocation()
  const fromHref = shownLocation ?? toHref
  const scrollY = scrollOf(event.state)
  changeScreen({ from: routeOf(fromHref), to: routeOf(toHref), fromHref, toHref }, () => {
    announce(toHref)
    // Al volver se recupera la posición de lectura (por ejemplo, de la ficha al catálogo).
    window.scrollTo({ top: scrollY ?? 0 })
  })
}

let subscribers = 0

/** Corrige en la barra de direcciones `/preguntar` por `/chat` (sin dejar otra entrada). */
function redirectLegacyPath() {
  const { pathname, search, hash } = window.location
  if (pathname.replace(/\/+$/, '') !== LEGACY_CHAT_PATH) return
  window.history.replaceState(window.history.state, '', `/chat${search}${hash}`)
}

function subscribe(callback: () => void) {
  if (subscribers++ === 0) {
    redirectLegacyPath()
    shownLocation = currentLocation()
    // La posición de lectura la recupera el propio sitio, dentro de la transición.
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    window.addEventListener('popstate', handlePopState)
  }
  window.addEventListener(NAVIGATION_EVENT, callback)
  return () => {
    window.removeEventListener(NAVIGATION_EVENT, callback)
    if (--subscribers === 0) window.removeEventListener('popstate', handlePopState)
  }
}

export interface NavigateOptions {
  /** No deja la URL actual en el historial. */
  readonly replace?: boolean | undefined
  /** Elemento pulsado (enlace, tarjeta, fila o formulario): de él sale la animación. */
  readonly origin?: Element | null | undefined
  /** Cambio dentro de una lista (filtro del catálogo): las filas viajan a su nuevo lugar. */
  readonly list?: boolean | undefined
  /** Pregunta escrita en la portada: se muestra en el telón al pasar al asistente. */
  readonly quote?: string | undefined
}

/**
 * Cambia de pantalla sin recargar, con la transición que corresponda (ver `change-screen.ts`).
 * `replace` sin otra opción solo corrige la URL: no anima ni deja la URL actual en el historial.
 */
export function navigate(to: Route | string, options: NavigateOptions = {}) {
  const href = typeof to === 'string' ? to : routeHref(to)
  const fromHref = currentLocation()
  if (href === fromHref) return
  const { replace = false } = options
  const commit = () => {
    if (replace) {
      window.history.replaceState(window.history.state, '', href)
    } else {
      rememberScroll()
      window.history.pushState(null, '', href)
    }
    announce(href)
    if (!replace) window.scrollTo({ top: 0 })
  }
  if (replace && !options.list) {
    commit()
    return
  }
  changeScreen(
    {
      from: routeOf(fromHref),
      to: routeOf(href),
      fromHref,
      toHref: href,
      origin: options.origin,
      list: options.list,
      quote: options.quote,
    },
    commit,
  )
}

/** Ruta activa; se actualiza con `navigate` y con los botones atrás/adelante del navegador. */
export function useRoute(): Route {
  const location = useSyncExternalStore(subscribe, currentLocation)
  const url = new URL(location, window.location.origin)
  return parseRoute(url.pathname, url.search)
}
