import { useEffect, useState, type SubmitEvent } from 'react'

import type { DocumentPage } from '@/domain'
import { formatProvenanceDate } from '@/interfaces/chat/provenance-format'
import { SourcePortals } from '@/interfaces/components/SourcePortals'
import { PageBanner } from '@/interfaces/site/PageBanner'
import { CONTAINER, SiteLayout } from '@/interfaces/site/SiteLayout'
import { useServices } from '@/interfaces/services'

const labels = {
  vigente: 'Vigente',
  no_verificado: 'Vigencia no verificada',
  desplazada: 'Desplazada',
  derogada: 'Derogada',
}

export function SourcesPage() {
  const { listDocuments } = useServices()
  const [text, setText] = useState('')
  const [request, setRequest] = useState({ search: '', offset: 0 })
  const [result, setResult] = useState<{
    request: typeof request
    page: DocumentPage | null
  }>()
  const pending = result?.request !== request
  const page = pending ? undefined : result.page

  useEffect(() => {
    const controller = new AbortController()
    void listDocuments.execute(request.search, request.offset, controller.signal).then(
      (next) => {
        if (!controller.signal.aborted) setResult({ request, page: next })
      },
      () => {
        if (!controller.signal.aborted) setResult({ request, page: null })
      },
    )
    return () => {
      controller.abort()
    }
  }, [request, listDocuments])

  function search(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setRequest({ search: text.trim(), offset: 0 })
  }

  return (
    <SiteLayout current="sources">
      <PageBanner
        title="Fuentes documentales"
        lead="Documentos oficiales que el asistente consulta, con su norma, fecha y vigencia. Cada uno muestra su estado para que sepas cuánto confiar en él."
        crumbs={[{ label: 'Fuentes' }]}
        photo="/fotos/municipalidad.jpg"
        containerClassName="[--site-max:56rem] xl:[--site-max:80rem]"
      />
      <div
        className={`${CONTAINER} pb-6 [--site-max:56rem] xl:grid xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-x-12 xl:[--site-max:80rem]`}
      >
        {/* En pantallas anchas va al costado de la lista; en las demás, entre el título y la búsqueda. */}
        <SourcePortals className="mt-6 xl:sticky xl:top-24 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-8 xl:self-start" />
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          <form className="mt-6" onSubmit={search} role="search">
            <label className="block text-sm font-medium" htmlFor="document-search">
              Buscar una fuente
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                id="document-search"
                type="search"
                maxLength={200}
                className="bg-sunken border-line-strong min-w-0 flex-1 rounded-lg border px-3 py-2"
                placeholder="Título, entidad o número de norma"
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                }}
              />
              <button
                className="bg-sunken rounded-lg px-4 py-2 font-medium pointer-coarse:min-h-11"
                type="submit"
              >
                Buscar
              </button>
            </div>
          </form>
          {pending && (
            <p className="text-ink-muted mt-6" role="status">
              Cargando fuentes…
            </p>
          )}
          {page === null && (
            <div className="mt-6">
              <p role="alert">No se pudieron cargar las fuentes.</p>
              <button
                className="text-brand underline pointer-coarse:min-h-11"
                onClick={() => {
                  setRequest({ ...request })
                }}
              >
                Reintentar
              </button>
            </div>
          )}
          {page?.items.length === 0 && (
            <p role="status" className="text-ink-muted mt-6">
              {request.search
                ? 'No hay fuentes que coincidan con la búsqueda.'
                : 'Aún no hay fuentes disponibles.'}
            </p>
          )}
          {page && page.items.length > 0 && (
            <ol
              start={request.offset + 1}
              aria-label="Documentos del corpus"
              className="divide-line mt-4 divide-y"
            >
              {page.items.map(({ title, provenance }, index) => {
                const norm = [provenance?.normType, provenance?.normNumber]
                  .filter(Boolean)
                  .join(' ')
                const published = formatProvenanceDate(provenance?.publishedAt ?? null)
                const retrieved = formatProvenanceDate(provenance?.retrievedAt ?? null)
                const validity = provenance?.validityStatus
                return (
                  <li className="py-4" key={String(request.offset + index)}>
                    <h2 className="font-semibold wrap-anywhere">{title}</h2>
                    <dl className="text-ink-muted mt-2 grid gap-1 text-sm">
                      {provenance?.issuingEntity && (
                        <div>
                          <dt className="sr-only">Entidad</dt>
                          <dd>{provenance.issuingEntity}</dd>
                        </div>
                      )}
                      {norm && (
                        <div>
                          <dt className="sr-only">Norma</dt>
                          <dd>{norm}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="sr-only">Vigencia</dt>
                        <dd>{validity ? labels[validity] : 'Vigencia sin registrar'}</dd>
                      </div>
                      {published && (
                        <div>
                          <dt className="inline">Publicación </dt>
                          <dd className="inline">{published}</dd>
                        </div>
                      )}
                      {retrieved && (
                        <div>
                          <dt className="inline">Consulta </dt>
                          <dd className="inline">{retrieved}</dd>
                        </div>
                      )}
                    </dl>
                    {provenance?.sourceUrl && (
                      <a
                        className="text-brand mt-2 inline-block underline underline-offset-4"
                        href={provenance.sourceUrl}
                      >
                        Ver documento oficial<span className="sr-only"> {title}</span>
                      </a>
                    )}
                  </li>
                )
              })}
            </ol>
          )}
          {page && (request.offset > 0 || page.nextOffset !== null) && (
            <nav
              aria-label="Paginación de fuentes"
              className="border-line mt-4 flex gap-4 border-t pt-4"
            >
              <button
                disabled={request.offset === 0}
                className="text-brand disabled:text-ink-muted underline"
                onClick={() => {
                  setRequest({ ...request, offset: Math.max(0, request.offset - 25) })
                }}
              >
                Anterior
              </button>
              <button
                disabled={page.nextOffset === null}
                className="text-brand disabled:text-ink-muted underline"
                onClick={() => {
                  if (page.nextOffset !== null) setRequest({ ...request, offset: page.nextOffset })
                }}
              >
                Siguiente
              </button>
            </nav>
          )}
        </div>
      </div>
    </SiteLayout>
  )
}
