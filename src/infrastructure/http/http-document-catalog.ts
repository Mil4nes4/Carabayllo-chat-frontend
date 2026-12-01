import type { DocumentCatalog, DocumentPage } from '@/domain'

import { toProvenance } from './provenance'
import { documentPageSchema } from './schemas'

export class HttpDocumentCatalog implements DocumentCatalog {
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  async list(search: string, offset: number, signal: AbortSignal): Promise<DocumentPage> {
    const params = new URLSearchParams({ q: search, offset: String(offset) })
    const response = await fetch(
      this.baseUrl.replace(/\/+$/, '') + '/documents?' + params.toString(),
      {
        signal,
      },
    )
    if (!response.ok) throw new Error('No se pudo consultar el catálogo.')
    const json: unknown = await response.json()
    const page = documentPageSchema.parse(json)
    return {
      items: page.items.map(({ title, provenance }) => ({
        title,
        provenance: provenance ? toProvenance(provenance) : null,
      })),
      nextOffset: page.next_offset,
    }
  }
}
