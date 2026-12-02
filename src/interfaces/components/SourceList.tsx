import { ArrowUpRight } from 'lucide-react'
import { useId } from 'react'

import type { Source, ValidityStatus } from '@/domain'
import { groupSources } from '@/interfaces/chat/group-sources'
import { validityPresentation } from '@/interfaces/chat/validity-presentation'
import { formatDocumentName } from '@/interfaces/chat/format-document-name'

import { SourceProvenanceList } from './SourceProvenance'

const VALIDITY_BADGES: Record<ValidityStatus, { label: string; className: string }> = {
  vigente: {
    label: 'Vigente',
    className: 'bg-ok-soft text-ok',
  },
  no_verificado: { label: 'No verificada', className: 'bg-warn-soft text-warn' },
  desplazada: { label: 'Desplazada', className: 'bg-sky-soft text-sky' },
  derogada: { label: 'Derogada', className: 'bg-danger-soft text-danger' },
}

export function SourceList({ sources }: { sources: readonly Source[] }) {
  const id = useId()
  if (sources.length === 0) return null

  const groups = groupSources(sources)
  const hasInactive = groups.some(({ statuses }) =>
    [...statuses].some((status) => validityPresentation[status] === 'warning'),
  )

  return (
    <>
      {hasInactive && (
        <p className="bg-danger-soft text-danger mt-3 rounded-lg p-3 text-sm">
          Esta respuesta cita normas desplazadas o derogadas.{' '}
          <a href={`#${id}`} className="text-brand underline underline-offset-2">
            Ver fuentes
          </a>
        </p>
      )}
      <section id={id} tabIndex={-1} aria-labelledby={`${id}-titulo`} className="mt-5">
        <h3
          id={`${id}-titulo`}
          className="text-ink-muted text-xs font-semibold tracking-[0.08em] uppercase"
        >
          Fuentes citadas
        </h3>
        <ul aria-label="Citas por documento" className="source-boxes">
          {groups.map(({ document, citations, pages, statuses, provenance }) => {
            const href = provenance?.sourceUrl ?? undefined
            const body = (
              <>
                <span aria-hidden="true" className="source-box-num">
                  [{citations.join(', ')}]
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold wrap-anywhere">
                    <span className="sr-only">
                      {citations.length === 1 ? 'Fuente' : 'Fuentes'} {citations.join(', ')}:{' '}
                    </span>
                    {formatDocumentName(document)}
                    <span className="sr-only">, </span>
                  </span>
                  <span className="text-ink-muted block text-sm">
                    {pages.size === 1 ? 'pág.' : 'págs.'} {[...pages].join(', ')}
                  </span>
                  {href && (
                    <span className="text-brand mt-1 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-2">
                      Sitio externo
                      <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                      <span className="sr-only"> (se abre en una pestaña nueva)</span>
                    </span>
                  )}
                </span>
              </>
            )
            return (
              <li
                key={document}
                tabIndex={-1}
                data-cites={citations.join(' ')}
                className="source-box"
              >
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="source-box-main"
                  >
                    {body}
                  </a>
                ) : (
                  <div className="source-box-main">{body}</div>
                )}
                <div className="flex flex-wrap items-center gap-1.5 empty:hidden">
                  {!href && (
                    <span className="text-ink-muted text-xs">Sin enlace oficial verificado</span>
                  )}
                  {[...statuses]
                    .filter((status) => validityPresentation[status] !== 'detail')
                    .map((status) => (
                      <span
                        key={status}
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${VALIDITY_BADGES[status].className}`}
                      >
                        <span className="sr-only">Vigencia: </span>
                        {VALIDITY_BADGES[status].label}
                      </span>
                    ))}
                </div>
              </li>
            )
          })}
        </ul>
        <SourceProvenanceList groups={groups} />
      </section>
    </>
  )
}
