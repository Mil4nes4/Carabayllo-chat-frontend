import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useEffect, useState, type SubmitEvent } from 'react'

import type { DocumentPage } from '@/domain'
import { formatProvenanceDate } from '@/interfaces/chat/provenance-format'
import { SourcePortals } from '@/interfaces/components/SourcePortals'
import { PageBanner } from '@/interfaces/site/PageBanner'
import { pageItems } from '@/interfaces/site/pagination'
import { CONTAINER, SiteLayout } from '@/interfaces/site/SiteLayout'
import { useServices } from '@/interfaces/services'

// Sello de vigencia (decorativo: la vigencia también figura en texto en la ficha).
const stamps = {
  vigente: 'Vigente',
  no_verificado: 'Sin verificar',
  desplazada: 'Desplazada',
  derogada: 'Derogada',
}

const labels = {
  vigente: 'Vigente',
  no_verificado: 'Vigencia no verificada',
  desplazada: 'Desplazada',
  derogada: 'Derogada',
}

const PAGE_BUTTON =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full px-3 text-sm font-medium transition-colors'

/**
 * Paginación de las fuentes: Anterior, los números de página (con «…» cuando hay muchas) y
 * Siguiente. La página actual va marcada con `aria-current="page"`. Mientras no se sabe cuántas
 * páginas hay, solo se muestran Anterior y Siguiente.
 */
function SourcesPagination({
  offset,
  nextOffset,
  offsets,
  onGo,
}: {
  offset: number
  nextOffset: number | null
  offsets: readonly number[] | undefined
  onGo: (offset: number) => void
}) {
  const index = offsets?.indexOf(offset) ?? -1
  const total = offsets?.length ?? 0
  const known = index >= 0
  const previous = known ? offsets?.[index - 1] : Math.max(0, offset - 25)
  return (
    <nav
      aria-label="Paginación de fuentes"
      // En el teléfono: Anterior y Siguiente arriba, y los números debajo en su propia fila.
      className="border-line mt-4 flex flex-wrap items-center justify-between gap-1 border-t pt-4 sm:justify-start"
    >
      <button
        type="button"
        disabled={offset === 0}
        className={`${PAGE_BUTTON} text-brand hover:bg-sunken disabled:text-ink-muted disabled:hover:bg-transparent`}
        onClick={() => {
          if (previous !== undefined) onGo(previous)
        }}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Anterior
      </button>
      {known && (
        <ol
          className="order-last flex w-full flex-wrap items-center gap-1 sm:order-none sm:w-auto"
          aria-label={`${String(total)} páginas`}
        >
          {pageItems(index + 1, total).map((item, position) =>
            item === 'gap' ? (
              <li
                key={`gap-${String(position)}`}
                aria-hidden="true"
                className="text-ink-muted px-1"
              >
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  aria-label={`Página ${String(item)}`}
                  aria-current={item === index + 1 ? 'page' : undefined}
                  className={`${PAGE_BUTTON} hover:bg-sunken aria-[current=page]:bg-selected aria-[current=page]:text-on-selected tabular-nums`}
                  onClick={() => {
                    const target = offsets?.[item - 1]
                    if (target !== undefined && item !== index + 1) onGo(target)
                  }}
                >
                  {item}
                </button>
              </li>
            ),
          )}
        </ol>
      )}
      <button
        type="button"
        disabled={nextOffset === null}
        className={`${PAGE_BUTTON} text-brand hover:bg-sunken disabled:text-ink-muted disabled:hover:bg-transparent`}
        onClick={() => {
          if (nextOffset !== null) onGo(nextOffset)
        }}
      >
        Siguiente
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  )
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
  // Inicio de cada página de la búsqueda actual: con eso se numeran (1 2 3 … 8).
  const [pages, setPages] = useState<{ search: string; offsets: readonly number[] }>()
  const offsets = pages?.search === request.search ? pages.offsets : undefined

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

  useEffect(() => {
    const controller = new AbortController()
    void listDocuments.pageOffsets(request.search, controller.signal).then(
      (next) => {
        if (!controller.signal.aborted) setPages({ search: request.search, offsets: next })
      },
      () => {
        // Sin el recorrido completo queda la paginación con Anterior y Siguiente.
      },
    )
    return () => {
      controller.abort()
    }
  }, [request.search, listDocuments])

  function goTo(offset: number) {
    setRequest({ ...request, offset })
  }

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
        photo="/fotos/fundo-el-fortin.jpg"
        containerClassName="[--site-max:56rem] xl:[--site-max:80rem]"
      />
      <div
        className={`${CONTAINER} pb-6 [--site-max:56rem] xl:grid xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-x-12 xl:[--site-max:80rem]`}
      >
        {/* En pantallas anchas va al costado de la lista; en las demás, entre el título y la búsqueda. */}
        <SourcePortals className="mt-6 xl:sticky xl:top-24 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-8 xl:self-start" />
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          <form className="sources-search" onSubmit={search} role="search">
            <label className="sources-search-label" htmlFor="document-search">
              Buscar una fuente
            </label>
            <div className="sources-search-box">
              <Search size={22} strokeWidth={1.75} aria-hidden="true" className="text-ink-muted" />
              <input
                id="document-search"
                type="search"
                maxLength={200}
                className="min-w-0 flex-1 bg-transparent py-2 text-[1.06rem] outline-none"
                placeholder="Título, entidad o número de norma, por ejemplo «535»"
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                }}
              />
              <button
                className="bg-action text-on-action hover:bg-action-hover min-h-11 shrink-0 rounded-full px-5 font-medium transition-colors"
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
              className="dossier-list"
            >
              {page.items.map(({ title, provenance }, index) => {
                const norm = [provenance?.normType, provenance?.normNumber]
                  .filter(Boolean)
                  .join(' ')
                const published = formatProvenanceDate(provenance?.publishedAt ?? null)
                const retrieved = formatProvenanceDate(provenance?.retrievedAt ?? null)
                const validity = provenance?.validityStatus
                return (
                  <li className="dossier" key={String(request.offset + index)}>
                    <span className="dossier-tab">{provenance?.normType ?? 'Documento'}</span>
                    {validity && (
                      <span className="dossier-stamp" data-status={validity} aria-hidden="true">
                        {stamps[validity]}
                      </span>
                    )}
                    <h2 className="dossier-title font-semibold wrap-anywhere">{title}</h2>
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
            <SourcesPagination
              offset={request.offset}
              nextOffset={page.nextOffset}
              offsets={offsets}
              onGo={goTo}
            />
          )}
        </div>
      </div>
    </SiteLayout>
  )
}
