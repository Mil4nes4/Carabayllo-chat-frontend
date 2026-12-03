import type { DocumentCatalog, DocumentPage } from '@/domain'

// Tope de páginas por si el servicio devolviera siempre un `next_offset` (el corpus ronda las 2).
const MAX_PAGES = 40

export class ListDocuments {
  private readonly catalog: DocumentCatalog

  constructor(catalog: DocumentCatalog) {
    this.catalog = catalog
  }

  execute(search: string, offset: number, signal: AbortSignal): Promise<DocumentPage> {
    return this.catalog.list(search, offset, signal)
  }

  /**
   * Desde dónde empieza cada página de una búsqueda (`[0, 25, 50…]`): el servicio no informa el
   * total, así que se recorren las páginas siguiendo `next_offset`. Sirve para numerar la
   * paginación y saltar a cualquier página.
   */
  async pageOffsets(search: string, signal: AbortSignal): Promise<number[]> {
    const offsets: number[] = []
    let offset: number | null = 0
    while (offset !== null && offsets.length < MAX_PAGES) {
      offsets.push(offset)
      const page: DocumentPage = await this.catalog.list(search, offset, signal)
      // Un `next_offset` que no avanza cortaría en bucle: se toma como el final.
      offset = page.nextOffset !== null && page.nextOffset > offset ? page.nextOffset : null
    }
    return offsets
  }
}
