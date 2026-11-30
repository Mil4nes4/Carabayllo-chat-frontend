import { useId } from 'react'

import type { Provenance, Source, ValidityStatus } from '@/domain'
import { formatDocumentName } from '@/interfaces/chat/format-document-name'

import { SourceProvenanceList } from './SourceProvenance'
import { Chip } from './ui/Chip'

export interface SourceGroup {
  document: string
  citations: number[]
  pages: Set<number>
  statuses: Set<ValidityStatus>
  provenance: Provenance | undefined
}

const VALIDITY_BADGES: Record<ValidityStatus, { label: string; className: string }> = {
  vigente: {
    label: 'Vigente',
    className: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  },
  no_verificado: {
    label: 'No verificada',
    className: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  },
  desplazada: { label: 'Desplazada', className: 'bg-sunken text-ink' },
  derogada: { label: 'Derogada', className: 'bg-danger-soft text-danger' },
}

function groupSources(sources: readonly Source[]): SourceGroup[] {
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

export function SourceList({ sources }: { sources: readonly Source[] }) {
  const id = useId()
  if (sources.length === 0) return null

  const groups = groupSources(sources)
  const needsVerification = groups.some(({ statuses }) => statuses.has('no_verificado'))
  const hasInactive = groups.some(
    ({ statuses }) => statuses.has('desplazada') || statuses.has('derogada'),
  )
  const notice = hasInactive
    ? needsVerification
      ? 'Esta respuesta cita normas desplazadas o derogadas y normas cuya vigencia no se ha verificado.'
      : 'Esta respuesta cita normas desplazadas o derogadas.'
    : 'Esta respuesta cita normas cuya vigencia no se ha verificado.'

  return (
    <>
      {(needsVerification || hasInactive) && (
        <p className="text-ink-muted mt-3 text-sm">
          {notice}{' '}
          <a href={`#${id}`} className="text-brand underline underline-offset-2">
            Ver fuentes
          </a>
        </p>
      )}
      <section id={id} tabIndex={-1} aria-label="Fuentes" className="mt-4">
        <ul aria-label="Citas por documento" className="flex flex-wrap gap-2">
          {groups.map(({ document, citations, pages, statuses, provenance }) => {
            const href = provenance?.sourceUrl ?? undefined
            return (
              <li key={document} className="flex max-w-full flex-wrap items-center gap-1.5">
                <Chip {...(href && { href })}>
                  <span aria-hidden="true" className="text-brand font-medium">
                    [{citations.join(', ')}]
                  </span>
                  <span className="min-w-0 wrap-anywhere">
                    <span className="sr-only">
                      {citations.length === 1 ? 'Fuente' : 'Fuentes'} {citations.join(', ')}:{' '}
                    </span>
                    {formatDocumentName(document)}, {pages.size === 1 ? 'pág.' : 'págs.'}{' '}
                    {[...pages].join(', ')}
                    {href && (
                      <>
                        <span className="ml-1 whitespace-nowrap underline">Sitio externo</span>
                        <span className="sr-only"> (se abre en una pestaña nueva)</span>
                      </>
                    )}
                  </span>
                </Chip>
                {!href && (
                  <span className="text-ink-muted text-xs">Sin enlace oficial verificado</span>
                )}
                {[...statuses].map((status) => (
                  <span
                    key={status}
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${VALIDITY_BADGES[status].className}`}
                  >
                    <span className="sr-only">Vigencia: </span>
                    {VALIDITY_BADGES[status].label}
                  </span>
                ))}
              </li>
            )
          })}
        </ul>
        <SourceProvenanceList groups={groups} />
      </section>
    </>
  )
}
