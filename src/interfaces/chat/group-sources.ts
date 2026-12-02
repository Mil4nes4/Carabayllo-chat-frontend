import type { Provenance, Source, ValidityStatus } from '@/domain'

export interface SourceGroup {
  document: string
  citations: number[]
  pages: Set<number>
  statuses: Set<ValidityStatus>
  provenance: Provenance | undefined
}

/** Agrupa las citas por documento, conservando el número de cada cita y las páginas sin repetir. */
export function groupSources(sources: readonly Source[]): SourceGroup[] {
  const groups = new Map<string, SourceGroup>()
  sources.forEach(({ document, page, provenance }, index) => {
    let group = groups.get(document)
    if (!group) {
      group = { document, citations: [], pages: new Set(), statuses: new Set(), provenance }
      groups.set(document, group)
    }
    group.citations.push(index + 1)
    group.pages.add(page)
    if (provenance?.validityStatus) group.statuses.add(provenance.validityStatus)
    if (!group.provenance || (!group.provenance.sourceUrl && provenance?.sourceUrl)) {
      group.provenance = provenance
    }
  })
  return [...groups.values()]
}
