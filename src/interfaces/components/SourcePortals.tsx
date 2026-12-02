import { useEffect, useState, type CSSProperties } from 'react'

import type { SourcePortalSummary } from '@/application/summarize-sources'
import { useServices } from '@/interfaces/services'

import { cx } from './ui/cx'

type State =
  { status: 'loading' } | { status: 'ready'; summary: SourcePortalSummary } | { status: 'error' }

const numberFormat = new Intl.NumberFormat('es-PE')

/**
 * «¿De dónde salen estos documentos?»: cuántos documentos del corpus vienen de cada portal
 * oficial, contados con el catálogo real (`GET /documents`, todas las páginas). Carga aparte de
 * la lista: mientras tanto muestra un aviso discreto y, si falla, no se muestra.
 */
export function SourcePortals({ className }: { className?: string }) {
  const { summarizeSourcePortals } = useServices()
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    summarizeSourcePortals.execute(controller.signal).then(
      (summary) => {
        if (!controller.signal.aborted) setState({ status: 'ready', summary })
      },
      () => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      },
    )
    return () => {
      controller.abort()
    }
  }, [summarizeSourcePortals])

  if (state.status === 'error') return null
  if (state.status === 'ready' && state.summary.total === 0) return null

  const summary = state.status === 'ready' ? state.summary : undefined
  const largest = Math.max(1, ...(summary?.portals.map(({ count }) => count) ?? []))

  return (
    <section
      aria-labelledby="origen-fuentes"
      className={cx('border-line bg-surface rounded-panel border p-5', className)}
    >
      <h2 id="origen-fuentes" className="text-lg font-semibold tracking-tight">
        ¿De dónde salen estos documentos?
      </h2>
      <p className="text-ink-muted mt-1 text-sm text-pretty">
        Cada documento indica la URL oficial de la que se obtuvo.
      </p>

      {summary ? (
        <>
          <ul className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-1">
            {summary.portals.map(({ name, count, sites }, index) => (
              <li key={name} className="min-w-0">
                <p className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium">{name}</span>
                  <span className="text-ink-muted shrink-0 tabular-nums">
                    {numberFormat.format(count)}
                    <span className="sr-only">{count === 1 ? ' documento' : ' documentos'}</span>
                  </span>
                </p>
                {/* Cinta del portal: crece desde la izquierda al aparecer (solo transform). */}
                <span aria-hidden="true" className="portal-ribbon">
                  <span
                    style={
                      {
                        width: `${String((count / largest) * 100)}%`,
                        '--i': index,
                      } as CSSProperties
                    }
                  />
                </span>
                <ul aria-label={`Sitios de ${name}`} className="mt-1 flex flex-wrap gap-x-3">
                  {sites.map(({ host, url }) => (
                    <li key={host} className="min-w-0">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener"
                        className="text-brand hover:text-brand-hover inline-flex items-center text-xs break-all underline underline-offset-2 pointer-coarse:min-h-11"
                      >
                        {host}
                        <span className="sr-only"> (se abre en una pestaña nueva)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="text-ink-muted border-line mt-4 border-t pt-3 text-xs">
            {numberFormat.format(summary.total)}{' '}
            {summary.total === 1 ? 'documento con URL oficial' : 'documentos con URL oficial'}
            {summary.withoutUrl > 0 &&
              ` · ${numberFormat.format(summary.withoutUrl)} sin URL registrada`}
            .
          </p>
        </>
      ) : (
        <p role="status" className="text-ink-muted mt-4 text-sm">
          Contando los documentos de cada portal…
        </p>
      )}
    </section>
  )
}
