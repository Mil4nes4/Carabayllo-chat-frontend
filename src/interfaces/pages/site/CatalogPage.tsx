import { Search } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { flushSync } from 'react-dom'

import {
  catalogFigures,
  searchProcedures,
  summarizeTopics,
  type ProcedureOrder,
} from '@/application/browse-procedures'
import type { Procedure } from '@/domain'
import { Button } from '@/interfaces/components/ui/Button'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { EmptyDrawerArt } from '@/interfaces/illustrations/StateArt'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { changeList } from '@/interfaces/motion/change-screen'
import { AMENDMENT_LABEL, formatFee, formatSoles, formatTerm } from '@/interfaces/procedures/format'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { navigate } from '@/interfaces/routing/routes'
import { BannerFigures, PageBanner } from '@/interfaces/site/PageBanner'
import { CONTAINER, SiteLayout } from '@/interfaces/site/SiteLayout'
import { TONE_SOFT, topicTone } from '@/interfaces/site/tones'
import { topicLook } from '@/interfaces/site/topic-look'

const PAGE_SIZE = 24

const ORDERS: readonly (readonly [ProcedureOrder, string])[] = [
  ['name', 'Ordenar por nombre'],
  ['cheapest', 'Menor costo primero'],
  ['priciest', 'Mayor costo primero'],
  ['fastest', 'Menor plazo primero'],
]

function ProcedureCard({ procedure }: { procedure: Procedure }) {
  return (
    <Link
      to={{ name: 'procedure', code: procedure.code }}
      data-vt-expand="dossier"
      data-vt-item={procedure.code}
      className="border-line bg-surface rounded-panel hover:border-line-strong flex h-full flex-col gap-2.5 p-4 transition-colors"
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
      <span className="line-clamp-3 leading-snug font-medium">
        <span data-vt-share="tram-titulo">{procedure.name}</span>
      </span>
      <span className="text-ink-muted mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
        <span>
          Costo <b className="text-ink font-semibold">{formatFee(procedure)}</b>
        </span>
        <span>
          Plazo <b className="text-ink font-semibold">{formatTerm(procedure)}</b>
        </span>
      </span>
    </Link>
  )
}

function Catalog({
  procedures,
  topic,
}: {
  procedures: readonly Procedure[]
  topic: string | undefined
}) {
  const [text, setText] = useState('')
  const [order, setOrder] = useState<ProcedureOrder>('name')
  const [hideRemoved, setHideRemoved] = useState(false)
  const [visible, setVisible] = useState(PAGE_SIZE)
  const query = useDeferredValue(text)

  const topics = summarizeTopics(procedures)
  const results = searchProcedures(procedures, { text: query, topic, hideRemoved, order })

  // Al cambiar el tema, el orden o «Ocultar eliminados», cada fila viaja a su nuevo lugar.
  function chooseTopic(next: string | undefined) {
    setVisible(PAGE_SIZE)
    navigate(next ? { name: 'catalog', topic: next } : { name: 'catalog' }, {
      replace: true,
      list: true,
    })
  }

  function rearrange(update: () => void) {
    changeList(() => {
      flushSync(update)
    })
  }

  const summary = [
    `${String(results.length)} ${results.length === 1 ? 'trámite' : 'trámites'}`,
    topic && `en «${topic}»`,
    query.trim() && `para «${query.trim()}»`,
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
            className="border-line bg-surface hover:border-line-strong aria-pressed:bg-ink aria-pressed:border-ink aria-pressed:text-paper inline-flex shrink-0 items-center rounded-full border px-4 py-2 text-[0.93rem] transition-colors pointer-coarse:min-h-11"
          >
            {label}
            <small className="ml-1.5 text-[0.78em] opacity-70">{count}</small>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3" role="search">
        <label className="border-line bg-surface focus-within:border-brand flex min-w-60 flex-[1_1_18rem] items-center gap-2.5 rounded-full border px-4 py-2.5 transition-[border-color,box-shadow] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_22%,transparent)] pointer-coarse:min-h-11">
          <Search size={18} strokeWidth={1.75} aria-hidden="true" className="text-ink-muted" />
          <span className="sr-only">Buscar trámite</span>
          <input
            type="search"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setVisible(PAGE_SIZE)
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
            rearrange(() => {
              setOrder(next)
            })
          }}
          className="border-line bg-surface rounded-full border px-4 py-2.5 text-sm pointer-coarse:min-h-11"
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
              const next = event.target.checked
              rearrange(() => {
                setHideRemoved(next)
              })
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
        <div className="py-10 text-center">
          <EmptyDrawerArt className="mx-auto h-auto w-52" />
          <h2 className="mt-4 text-xl font-semibold">No encontramos trámites</h2>
          <p className="text-ink-muted mt-1">Prueba con otra palabra o pregúntale al asistente.</p>
          <Link
            to={{ name: 'chat', ...(query.trim() ? { question: query.trim() } : {}) }}
            className="bg-action text-on-action hover:bg-action-hover rounded-control mt-5 inline-flex h-10 items-center px-4 text-sm font-medium"
          >
            Preguntar al asistente
          </Link>
        </div>
      ) : (
        <>
          <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {results.slice(0, visible).map((procedure) => (
              <li key={procedure.code}>
                <ProcedureCard procedure={procedure} />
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
  const rows: (readonly [string, string])[] = []
  if (figures) {
    rows.push([String(figures.total), figures.total === 1 ? 'trámite' : 'trámites'])
    rows.push([String(figures.free), figures.free === 1 ? 'gratuito' : 'gratuitos'])
    if (figures.minFee !== undefined && figures.maxFee !== undefined) {
      rows.push([
        figures.minFee === figures.maxFee
          ? formatSoles(figures.minFee)
          : `${formatSoles(figures.minFee)} – ${formatSoles(figures.maxFee)}`,
        'rango de costos',
      ])
    }
    if (figures.removed > 0) rows.push([String(figures.removed), 'eliminados por la Ord. 535'])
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

export function CatalogPage({ topic }: { topic?: string | undefined }) {
  const { state, retry } = useProcedures()

  return (
    <SiteLayout current="catalog">
      <CatalogBanner
        procedures={state.status === 'ready' ? state.procedures : undefined}
        topic={topic}
      />
      <div className={cx(CONTAINER, 'pt-6')}>
        {state.status === 'ready' && <Catalog procedures={state.procedures} topic={topic} />}
        {state.status === 'loading' && (
          <div
            role="status"
            aria-label="Cargando trámites"
            className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="rounded-panel h-32" />
            ))}
          </div>
        )}
        {state.status === 'error' && (
          <div role="alert" className="py-10 text-center">
            <p>No se pudieron cargar los trámites. Revisa tu conexión.</p>
            <Button variant="secondary" className="mt-4" onClick={retry}>
              Reintentar
            </Button>
          </div>
        )}
      </div>
    </SiteLayout>
  )
}
