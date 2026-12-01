import type { DocumentCatalog, DocumentPage } from '@/domain'

export class ListDocuments {
  private readonly catalog: DocumentCatalog

  constructor(catalog: DocumentCatalog) {
    this.catalog = catalog
  }

  execute(search: string, offset: number, signal: AbortSignal): Promise<DocumentPage> {
    return this.catalog.list(search, offset, signal)
  }
}
