import { MessageSquareText, RotateCw, Search } from 'lucide-react'
import { m } from 'motion/react'
import {
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

import {
  catalogFigures,
  normalizeText,
  searchProcedures,
  summarizeTopics,
  type ProcedureOrder,
} from '@/application/browse-procedures'
import type { Procedure } from '@/domain'
import { Button } from '@/interfaces/components/ui/Button'
import { cx } from '@/interfaces/components/ui/cx'
import { useCardLight, useMagnetic } from '@/interfaces/fx/cursor-effects'
import { useCountUp } from '@/interfaces/hooks/useCountUp'
import {
  DisconnectedArt,
  EmptyDrawerArt,
  SearchingDocumentsArt,
} from '@/interfaces/illustrations/StateArt'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { AMENDMENT_LABEL, formatFee, formatSoles, formatTerm } from '@/interfaces/procedures/format'
import { highlightParts } from '@/interfaces/procedures/highlight'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { rememberCatalog } from '@/interfaces/routing/catalog-memory'
import { navigate, routeHref, type Route } from '@/interfaces/routing/routes'
import { BannerFigures, PageBanner } from '@/interfaces/site/PageBanner'
import { CONTAINER, SiteLayout } from '@/interfaces/site/SiteLayout'
import { TONE_SOFT, topicTone } from '@/interfaces/site/tones'
import { topicLook } from '@/interfaces/site/topic-look'

const PAGE_SIZE = 24
/** Filas que entran escalonadas al filtrar (las demás aparecen sin animación, para no costar). */
const STAGGERED_ROWS = 12
/** Palabras que se ofrecen cuando la búsqueda no encuentra nada (solo las que sí tienen trámites). */
const SUGGESTIONS = ['licencia', 'divorcio', 'publicidad'] as const

const ORDERS: readonly (readonly [ProcedureOrder, string])[] = [
  ['name', 'Ordenar por nombre'],
  ['cheapest', 'Menor costo primero'],
  ['priciest', 'Mayor costo primero'],
  ['fastest', 'Menor plazo primero'],
]

/** Nombre del trámite con lo buscado resaltado (sin importar tildes ni mayúsculas). */
function HighlightedName({ name, query }: { name: string; query: string }) {
  const parts = highlightParts(name, query)
  return (
    <>
      {parts.map((part, index) =>
        part.match ? (
          <mark key={String(index)} className="r9-mark">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  )
}

function ProcedureCard({ procedure, query }: { procedure: Procedure; query: string }) {
  return (
    <Link
      to={{ name: 'procedure', code: procedure.code }}
      data-vt-expand="dossier"
      data-vt-item={procedure.code}
      data-cursor="Clic para abrir la ficha"
      data-cursor-icon="sheet"
      className="r9-row fx-light border-line bg-surface rounded-panel hover:border-line-strong flex h-full flex-col gap-2.5 p-4"
    >
      <span className="flex flex-wrap gap-1.5">
        <span
          className={cx(
            TONE_SOFT[topicTone(procedure.topic)],
            'rounded-full px-2.5 py-0.5 text-xs',
          )}
        >
          {procedure.topic}
        </span>
        {procedure.kind === 'Servicio' && (
          <span className="bg-sunken text-ink-muted rounded-full px-2.5 py-0.5 text-xs">
            Servicio
          </span>
        )}
        {procedure.amendment && (
          <span
            className={cx(
              'rounded-full px-2.5 py-0.5 text-xs font-medium',
              procedure.amendment === 'removed' ? 'bg-warn-soft text-warn' : 'bg-sky-soft text-sky',
            )}
          >
            {AMENDMENT_LABEL[procedure.amendment]}
          </span>
        )}
      </span>
      <span className="r9-row-name line-clamp-3 leading-snug font-medium">
        <span data-vt-share="tram-titulo">
          <HighlightedName name={procedure.name} query={query} />
        </span>
      </span>
      <span className="text-ink-muted mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
        <span>
          Costo <b className="text-ink font-semibold">{formatFee(procedure)}</b>
        </span>
        <span>
          Plazo <b className="text-ink font-semibold">{formatTerm(procedure)}</b>
        </span>
        <span className="r9-row-see" aria-hidden="true">
          Ver ficha <span className="r9-row-arrow">→</span>
        </span>
      </span>
    </Link>
  )
}

/** Sin resultados: archivador con polilla, palabras para probar y la pregunta al asistente. */
function NoResults({
  query,
  suggestions,
  onSuggest,
}: {
  query: string
  suggestions: readonly string[]
  onSuggest: (word: string) => void
}) {
  const magnet = useMagnetic(5)
  return (
    <div className="r9-empty py-10 text-center">
      <EmptyDrawerArt className="mx-auto w-52" />
      <h2 className="mt-2 text-xl font-semibold">No encontramos trámites</h2>
      <p className="text-ink-muted mt-1">Prueba con otra palabra o pregúntale al asistente.</p>
      {suggestions.length > 0 && (
        <div
          role="group"
          aria-label="Probar con"
          className="mt-4 flex flex-wrap items-center justify-center gap-2"
        >
          <span className="text-ink-muted text-sm" aria-hidden="true">
            Prueba con:
          </span>
          {suggestions.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => {
                onSuggest(word)
              }}
              className="r9-suggestion border-line bg-surface hover:border-brand hover:bg-brand-soft min-h-9 rounded-full border px-3.5 text-sm pointer-coarse:min-h-11"
            >
              {word}
            </button>
          ))}
        </div>
      )}
      <Link
        ref={magnet}
        to={{ name: 'chat', ...(query ? { question: query } : {}) }}
        className="fx-magnet fx-shine bg-action text-on-action hover:bg-action-hover rounded-control mt-5 inline-flex min-h-11 max-w-full items-center px-4 py-2 text-sm font-medium"
      >
        <span className="fx-magnet-label">
          <MessageSquareText size={18} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 break-words">
            {query ? `Preguntar al asistente por «${query}»` : 'Preguntar al asistente'}
          </span>
        </span>
      </Link>
    </div>
  )
}

type CatalogRoute = Extract<Route, { name: 'catalog' }>
/** Cambio en la vista: `undefined` quita el tema o vuelve al orden por nombre. */
type CatalogChange = {
  readonly [Key in Exclude<keyof CatalogRoute, 'name'>]?: CatalogRoute[Key] | undefined
}

function Catalog({
  procedures,
  route,
  enter,
}: {
  procedures: readonly Procedure[]
  /** Tema, búsqueda, orden y filtro vienen de la URL (se conservan al volver de una ficha). */
  route: CatalogRoute
  /** Las filas entran escalonadas al aparecer (cuando vienen de la carga, no de la caché). */
  enter: boolean
}) {
  const { topic, hideRemoved = false } = route
  const order: ProcedureOrder = route.order ?? 'name'
  // El campo responde al instante; la URL se corrige a la par (sin dejar entradas en el historial).
  const [text, setText] = useState(route.query ?? '')
  const [visible, setVisible] = useState(PAGE_SIZE)
  // Solo la búsqueda escalona las filas que entran: el tema, el orden y «Ocultar eliminados» ya
  // tienen su transición (cada fila viaja a su nuevo lugar) y no se mezclan las dos.
  const [staggerRows, setStaggerRows] = useState(enter)
  const query = useDeferredValue(text)
  const searchRef = useRef<HTMLInputElement>(null)
  // Luz de borde compartida: sigue al cursor por toda la rejilla.
  const gridLight = useCardLight({ shared: true })

  const topics = summarizeTopics(procedures)
  const results = searchProcedures(procedures, { text: query, topic, hideRemoved, order })
  const trimmed = query.trim()

  /** Vista del catálogo con un cambio, tal como va en la URL. */
  function withChange(change: CatalogChange): CatalogRoute {
    const next = { ...route, query: text, ...change }
    const typed = next.query ?? ''
    return {
      name: 'catalog',
      ...(next.topic ? { topic: next.topic } : {}),
      ...(typed.trim() ? { query: typed } : {}),
      ...(next.order ? { order: next.order } : {}),
      ...(next.hideRemoved ? { hideRemoved: true } : {}),
    }
  }

  // Al cambiar el tema, el orden o «Ocultar eliminados», cada fila viaja a su nuevo lugar.
  function rearrange(change: CatalogChange) {
    setStaggerRows(false)
    navigate(withChange(change), { replace: true, list: true })
  }

  function chooseTopic(next: string | undefined) {
    setVisible(PAGE_SIZE)
    rearrange({ topic: next })
  }

  function search(value: string, change: CatalogChange = {}) {
    setText(value)
    setVisible(PAGE_SIZE)
    setStaggerRows(true)
    navigate(withChange({ ...change, query: value }), { replace: true })
  }

  // Una sugerencia busca en todos los temas y devuelve el foco al buscador.
  function suggest(word: string) {
    search(word, { topic: undefined })
    searchRef.current?.focus()
  }

  const suggestions =
    results.length === 0
      ? SUGGESTIONS.filter(
          (word) =>
            normalizeText(word) !== normalizeText(trimmed) &&
            searchProcedures(procedures, { text: word, hideRemoved }).length > 0,
        )
      : []

  const summary = [
    `${String(results.length)} ${results.length === 1 ? 'trámite' : 'trámites'}`,
    topic && `en «${topic}»`,
    trimmed && `para «${trimmed}»`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <div className="catalog-rail" role="group" aria-label="Filtrar por tema">
        {[
          { name: undefined, label: 'Todos', count: procedures.length },
          ...topics.map((t) => ({ name: t.name, label: t.name, count: t.count })),
        ].map(({ name, label, count }) => (
          <button
            key={label}
            type="button"
            aria-pressed={topic === name}
            onClick={() => {
              chooseTopic(name)
            }}
            className="r9-pill border-line bg-surface hover:border-line-strong aria-pressed:text-on-selected relative inline-flex shrink-0 items-center rounded-full border px-4 py-2 text-[0.93rem] transition-colors aria-pressed:border-transparent aria-pressed:bg-transparent pointer-coarse:min-h-11"
          >
            {topic === name && (
              // Indicador que se desliza de la píldora anterior a la elegida.
              <m.span
                layoutId="catalog-topic-indicator"
                aria-hidden="true"
                className="r9-pill-indicator bg-selected absolute -inset-px"
                // El radio en estilo deja que Motion lo corrija mientras la píldora se estira.
                style={{ borderRadius: 999 }}
                transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
              />
            )}
            <span className="relative">
              {label}
              <small className="ml-1.5 text-[0.78em] opacity-70">{count}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3" role="search">
        <label className="r9-search border-line-strong bg-surface focus-within:border-brand flex min-w-60 flex-[1_1_18rem] items-center gap-2.5 rounded-full border px-4 py-2.5 transition-[border-color,box-shadow] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_22%,transparent)] pointer-coarse:min-h-11">
          <Search size={18} strokeWidth={1.75} aria-hidden="true" className="text-ink-muted" />
          <span className="sr-only">Buscar trámite</span>
          <input
            ref={searchRef}
            type="search"
            value={text}
            onChange={(event) => {
              search(event.target.value)
            }}
            placeholder="Busca un trámite, por ejemplo «matrimonio»"
            className="min-w-0 flex-1 bg-transparent outline-none"
          />
        </label>
        <label className="sr-only" htmlFor="orden">
          Ordenar
        </label>
        <select
          id="orden"
          value={order}
          onChange={(event) => {
            const next = event.target.value as ProcedureOrder
            rearrange({ order: next === 'name' ? undefined : next })
          }}
          className="border-line-strong bg-surface rounded-full border px-4 py-2.5 text-sm pointer-coarse:min-h-11"
        >
          {ORDERS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="text-ink-muted inline-flex cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11">
          <input
            type="checkbox"
            checked={hideRemoved}
            onChange={(event) => {
              rearrange({ hideRemoved: event.target.checked })
            }}
            className="accent-brand size-[18px]"
          />
          Ocultar eliminados por la Ord. 535
        </label>
      </div>

      <p role="status" className="text-ink-muted mt-4 mb-3 text-sm">
        {summary}
      </p>

      {results.length === 0 ? (
        <NoResults query={trimmed} suggestions={suggestions} onSuggest={suggest} />
      ) : (
        <>
          <ul
            ref={gridLight}
            className={cx(
              'grid gap-3 md:grid-cols-2 2xl:grid-cols-3',
              staggerRows && 'r9-rows-enter',
            )}
          >
            {results.slice(0, visible).map((procedure, index) => (
              <li
                key={procedure.code}
                style={index < STAGGERED_ROWS ? ({ '--i': index } as CSSProperties) : undefined}
              >
                <ProcedureCard procedure={procedure} query={trimmed} />
              </li>
            ))}
          </ul>
          {results.length > visible && (
            <div className="mt-6 flex justify-center">
              <Button
                variant="secondary"
                onClick={() => {
                  setVisible((n) => n + PAGE_SIZE)
                }}
              >
                Mostrar más
              </Button>
            </div>
          )}
        </>
      )}
    </>
  )
}

/** Número de la cabecera que cuenta desde 0 hasta su valor real (el lector oye solo el final). */
function CountingFigure({
  value,
  format = String,
  scale = 1,
}: {
  value: number
  format?: (value: number) => string
  /** Se cuenta en unidades más finas (céntimos) para no perder decimales. */
  scale?: number
}) {
  const shown = useCountUp(Math.round(value * scale), true)
  const final = format(value)
  if (shown === undefined || shown === Math.round(value * scale)) return final
  return (
    <>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true">{format(shown / scale)}</span>
    </>
  )
}

/** Cabecera del catálogo: todo el TUPA o el tema elegido, con sus cifras calculadas de los datos. */
function CatalogBanner({
  procedures,
  topic,
}: {
  procedures: readonly Procedure[] | undefined
  topic: string | undefined
}) {
  const look = topic === undefined ? undefined : topicLook(topic)
  const subset = topic === undefined ? procedures : procedures?.filter((p) => p.topic === topic)
  const figures = subset && catalogFigures(subset)
  const rows: (readonly [ReactNode, string])[] = []
  if (figures) {
    rows.push([
      <CountingFigure value={figures.total} />,
      figures.total === 1 ? 'trámite' : 'trámites',
    ])
    rows.push([
      <CountingFigure value={figures.free} />,
      figures.free === 1 ? 'gratuito' : 'gratuitos',
    ])
    if (figures.minFee !== undefined && figures.maxFee !== undefined) {
      rows.push([
        figures.minFee === figures.maxFee ? (
          <CountingFigure value={figures.minFee} scale={100} format={formatSoles} />
        ) : (
          <>
            <CountingFigure value={figures.minFee} scale={100} format={formatSoles} />
            {' – '}
            <CountingFigure value={figures.maxFee} scale={100} format={formatSoles} />
          </>
        ),
        'rango de costos',
      ])
    }
    if (figures.removed > 0) {
      rows.push([<CountingFigure value={figures.removed} />, 'eliminados por la Ord. 535'])
    }
  }
  const total = procedures?.length
  const intro = total === undefined ? 'Los' : `Los ${String(total)}`
  return (
    <PageBanner
      title={topic ?? 'Todos los trámites'}
      lead={
        look?.blurb ??
        `${intro} procedimientos y servicios del TUPA 2024 (Ordenanza 505-2024/MDC), con su costo, su plazo y sus requisitos.`
      }
      crumbs={
        topic === undefined
          ? [{ label: 'Trámites' }]
          : [{ label: 'Trámites', to: { name: 'catalog' } }, { label: topic }]
      }
      photo={look?.photo ?? '/fotos/laderas.jpg'}
      {...(look && { color: look.color })}
      {...(topic !== undefined && {
        // El dibujo del tema se traza en grande, una y otra vez.
        art: <TopicIllustration key={topic} topic={topic} loop />,
      })}
    >
      {rows.length > 0 && <BannerFigures figures={rows} />}
    </PageBanner>
  )
}

/** Cargando: la lupa recorre los documentos y los esqueletos de las filas brillan. */
function CatalogLoading() {
  return (
    <div role="status" aria-label="Cargando trámites">
      <p className="text-ink-muted mb-4 flex items-center gap-4 text-sm">
        <SearchingDocumentsArt className="h-16 w-[7.4rem] shrink-0" />
        <span>
          Buscando los trámites del TUPA
          <span className="r9-dots" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} style={{ '--i': i } as CSSProperties} />
            ))}
          </span>
        </span>
      </p>
      <div aria-hidden="true" className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="r9-skeleton" style={{ '--i': i } as CSSProperties}>
            <i className="top-4 w-24" />
            <i className="top-10 h-3.5 w-3/4" />
            <i className="top-[3.6rem] h-3.5 w-[55%]" />
            <i className="bottom-4 w-2/5" />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Error: el cable entre los edificios se corta y se sacude; «Reintentar» vuelve a cargar. */
function CatalogError({
  retrying,
  failures,
  onRetry,
}: {
  retrying: boolean
  /** Fallos hasta ahora: con cada uno nuevo, el cable se vuelve a sacudir. */
  failures: number
  onRetry: () => void
}) {
  return (
    <div role="alert" className="r9-failure py-8 text-center">
      <DisconnectedArt key={String(failures)} className="r9-failure-art mx-auto h-auto w-52" />
      <h2 className="mt-3 text-xl font-semibold">No se pudieron cargar los trámites</h2>
      <p className="text-ink-muted mt-1">Revisa tu conexión y vuelve a intentarlo.</p>
      <Button
        variant="secondary"
        aria-disabled={retrying || undefined}
        aria-busy={retrying || undefined}
        className={cx('mt-4', retrying && 'r9-retrying')}
        onClick={() => {
          if (!retrying) onRetry()
        }}
      >
        <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" className="r9-retry-icon" />
        {retrying ? 'Reintentando…' : 'Reintentar'}
      </Button>
    </div>
  )
}

export function CatalogPage({ route = { name: 'catalog' } }: { route?: CatalogRoute }) {
  const { topic } = route
  const { state, retry } = useProcedures()
  // La ficha vuelve a esta misma vista con su enlace «Trámites».
  const href = routeHref(route)
  useEffect(() => {
    rememberCatalog(route)
    // `href` resume la vista: basta con guardarla cuando cambia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href])
  // Recuerda si hubo una carga de verdad (y si la pidió «Reintentar»): así las filas entran
  // escalonadas al llegar, y el error sigue a la vista con «Reintentando…» mientras se carga.
  const [sawLoading, setSawLoading] = useState(false)
  const [retried, setRetried] = useState(false)
  const [failures, setFailures] = useState(0)
  const [lastStatus, setLastStatus] = useState(state.status)
  if (state.status === 'loading' && !sawLoading) setSawLoading(true)
  if (state.status !== lastStatus) {
    setLastStatus(state.status)
    if (state.status === 'error') setFailures((n) => n + 1)
  }
  const retrying = retried && state.status === 'loading'

  const announcement =
    state.status === 'ready' && retried
      ? 'Trámites cargados.'
      : retrying
        ? 'Reintentando cargar los trámites…'
        : ''

  return (
    <SiteLayout current="catalog">
      <CatalogBanner
        procedures={state.status === 'ready' ? state.procedures : undefined}
        topic={topic}
      />
      <div className={cx(CONTAINER, 'pt-6')}>
        <p role="status" className="sr-only">
          {announcement}
        </p>
        {state.status === 'ready' && (
          <Catalog procedures={state.procedures} route={route} enter={sawLoading} />
        )}
        {state.status === 'loading' && !retrying && <CatalogLoading />}
        {(state.status === 'error' || retrying) && (
          <CatalogError
            retrying={retrying}
            failures={failures}
            onRetry={() => {
              setRetried(true)
              retry()
            }}
          />
        )}
      </div>
    </SiteLayout>
  )
}
