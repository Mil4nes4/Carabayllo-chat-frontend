import type { CatalogDocument, DocumentCatalog } from '@/domain'

/** Un sitio web del que salió al menos un documento. */
export interface SourceSite {
  readonly host: string
  readonly url: string
}

/** Portal oficial (o grupo de portales) con cuántos documentos del corpus salen de él. */
export interface SourcePortal {
  readonly name: string
  readonly count: number
  /** Sitios de este grupo que aparecen en el corpus, en orden alfabético. */
  readonly sites: readonly SourceSite[]
}

export interface SourcePortalSummary {
  /** De más a menos documentos; «Otros portales del Estado» siempre al final. */
  readonly portals: readonly SourcePortal[]
  /** Documentos con una URL oficial válida (los que se reparten entre los portales). */
  readonly total: number
  /** Documentos sin URL de origen registrada o con una URL que no se pudo leer. */
  readonly withoutUrl: number
}

export const OTHER_PORTALS = 'Otros portales del Estado'

/** Dominio → nombre del portal. Lo que no esté aquí cuenta como «Otros portales del Estado». */
export const PORTAL_NAMES: Readonly<Record<string, string>> = {
  'web.municarabayllo.gob.pe': 'Portal de la Municipalidad de Carabayllo',
  'www.municarabayllo.gob.pe': 'Portal de la Municipalidad de Carabayllo',
  'municarabayllo.gob.pe': 'Portal de la Municipalidad de Carabayllo',
  'busquedas.elperuano.pe': 'El Peruano, normas legales',
  'www.gob.pe': 'Plataforma del Estado (gob.pe)',
  'cdn.www.gob.pe': 'Plataforma del Estado (gob.pe)',
  'www.sat.gob.pe': 'SAT de Lima, ratificaciones de arbitrios',
  'www2.congreso.gob.pe': 'Congreso, CENEPRED y otras municipalidades',
  'sigrid.cenepred.gob.pe': 'Congreso, CENEPRED y otras municipalidades',
  'www.muniate.gob.pe': 'Congreso, CENEPRED y otras municipalidades',
  'www.municomas.gob.pe': 'Congreso, CENEPRED y otras municipalidades',
  'www.miraflores.gob.pe': 'Congreso, CENEPRED y otras municipalidades',
}

function siteOf(sourceUrl: string | null | undefined): SourceSite | undefined {
  if (!sourceUrl) return undefined
  try {
    const url = new URL(sourceUrl)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
    const host = url.hostname.toLowerCase()
    return { host, url: `${url.protocol}//${host}/` }
  } catch {
    return undefined
  }
}

/** Agrupa los documentos por el portal oficial de su URL de origen. Función pura. */
export function groupByPortal(
  documents: readonly CatalogDocument[],
  names: Readonly<Record<string, string>> = PORTAL_NAMES,
): SourcePortalSummary {
  const groups = new Map<string, { count: number; sites: Map<string, SourceSite> }>()
  let withoutUrl = 0
  for (const document of documents) {
    const site = siteOf(document.provenance?.sourceUrl)
    if (!site) {
      withoutUrl += 1
      continue
    }
    const name = names[site.host] ?? OTHER_PORTALS
    const group = groups.get(name) ?? { count: 0, sites: new Map<string, SourceSite>() }
    group.count += 1
    group.sites.set(site.host, site)
    groups.set(name, group)
  }

  const portals = [...groups]
    .map(([name, { count, sites }]) => ({
      name,
      count,
      sites: [...sites.values()].sort((a, b) => a.host.localeCompare(b.host)),
    }))
    .sort((a, b) => {
      if (a.name === OTHER_PORTALS) return 1
      if (b.name === OTHER_PORTALS) return -1
      return b.count - a.count || a.name.localeCompare(b.name, 'es')
    })
  return { portals, total: documents.length - withoutUrl, withoutUrl }
}

// Tope de páginas por si el servicio devolviera siempre un `next_offset` (el corpus ronda las 2).
const MAX_PAGES = 40

/**
 * Recorre todas las páginas del catálogo de documentos y resume de qué portales oficiales salen.
 */
export class SummarizeSourcePortals {
  private readonly catalog: DocumentCatalog

  constructor(catalog: DocumentCatalog) {
    this.catalog = catalog
  }

  async execute(signal: AbortSignal): Promise<SourcePortalSummary> {
    const documents: CatalogDocument[] = []
    let offset: number | null = 0
    for (let page = 0; offset !== null && page < MAX_PAGES; page += 1) {
      const result = await this.catalog.list('', offset, signal)
      documents.push(...result.items)
      // Un `next_offset` que no avanza cortaría en bucle: se toma como el final.
      offset = result.nextOffset !== null && result.nextOffset > offset ? result.nextOffset : null
    }
    return groupByPortal(documents)
  }
}
