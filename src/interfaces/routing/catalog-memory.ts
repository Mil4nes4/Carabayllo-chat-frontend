import { parseRoute, routeHref, type Route } from './routes'

type CatalogRoute = Extract<Route, { name: 'catalog' }>

const STORAGE_KEY = 'carabayllo:catalogo'

/** Guarda la última vista del catálogo (tema, búsqueda, orden y filtro) de esta pestaña. */
export function rememberCatalog(route: CatalogRoute) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, routeHref(route))
  } catch {
    // Sin almacenamiento (modo privado estricto): el enlace vuelve al catálogo completo.
  }
}

/** Última vista del catálogo, para el enlace «Trámites» de la ficha; si no hay, el catálogo entero. */
export function lastCatalog(): CatalogRoute {
  try {
    const href = window.sessionStorage.getItem(STORAGE_KEY)
    if (href) {
      const url = new URL(href, window.location.origin)
      const route = parseRoute(url.pathname, url.search)
      if (route.name === 'catalog') return route
    }
  } catch {
    // Igual que arriba: sin almacenamiento no hay vista guardada.
  }
  return { name: 'catalog' }
}
