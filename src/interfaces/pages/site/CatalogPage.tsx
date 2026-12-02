import { Search } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { flushSync } from 'react-dom'

import {
  searchProcedures,
  summarizeTopics,
  type ProcedureOrder,
} from '@/application/browse-procedures'
import type { Procedure } from '@/domain'
import { Button } from '@/interfaces/components/ui/Button'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { EmptyDrawerArt } from '@/interfaces/illustrations/StateArt'
import { changeList } from '@/interfaces/motion/change-screen'
import { AMENDMENT_LABEL, formatFee, formatTerm } from '@/interfaces/procedures/format'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { navigate } from '@/interfaces/routing/routes'
import { CONTAINER, PageHeading, SiteLayout } from '@/interfaces/site/SiteLayout'
import { TONE_SOFT, topicTone } from '@/interfaces/site/tones'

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
  const removedCount = procedures.filter((p) => p.amendment === 'removed').length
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
      <div className="flex flex-wrap items-center gap-3" role="search">
        <label className="border-line-strong bg-surface rounded-control focus-within:border-brand flex min-w-60 flex-1 items-center gap-2.5 border px-3 py-2 pointer-coarse:min-h-11">
          <Search size={18} strokeWidth={1.75} aria-hidden="true" className="text-ink-muted" />
          <span className="sr-only">Buscar trámite</span>
          <input
            type="search"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setVisible(PAGE_SIZE)
            }}
            placeholder="Buscar por nombre o código"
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
          className="border-line-strong bg-surface rounded-control border px-3 py-2 text-sm pointer-coarse:min-h-11"
        >
          {ORDERS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por tema">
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
            className="border-line bg-surface hover:border-line-strong aria-pressed:bg-action aria-pressed:border-action aria-pressed:text-on-action inline-flex items-center rounded-full border px-3 py-1 text-sm transition-colors pointer-coarse:min-h-11"
          >
            {label}
            <span className="ml-1.5 opacity-70">{count}</span>
          </button>
        ))}
      </div>

      <label className="text-ink-muted mt-4 inline-flex cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11">
        <input
          type="checkbox"
          checked={hideRemoved}
          onChange={(event) => {
            const next = event.target.checked
            rearrange(() => {
              setHideRemoved(next)
            })
          }}
          className="accent-brand size-4"
        />
        Ocultar los {removedCount} trámites que la Ordenanza 535 dispone eliminar
      </label>

      <p role="status" className="text-ink-muted mt-5 mb-3 text-sm">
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

export function CatalogPage({ topic }: { topic?: string | undefined }) {
  const { state, retry } = useProcedures()

  return (
    <SiteLayout current="catalog">
      <div className={CONTAINER}>
        <PageHeading
          title="Trámites municipales"
          lead="Procedimientos y servicios del TUPA 2024 con su costo, plazo y requisitos."
        />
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
