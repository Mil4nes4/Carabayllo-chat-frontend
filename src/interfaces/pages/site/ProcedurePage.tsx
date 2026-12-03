import { CircleAlert, MessageSquareText } from 'lucide-react'

import type { Procedure } from '@/domain'
import { Button } from '@/interfaces/components/ui/Button'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { useMagnetic } from '@/interfaces/fx/cursor-effects'
import { useInViewport } from '@/interfaces/hooks/useInViewport'
import { useMinuteClock } from '@/interfaces/hooks/useMinuteClock'
import { summarize } from '@/interfaces/procedures/format'
import { ProcedureChecklist } from '@/interfaces/procedures/ProcedureChecklist'
import { ProcedureFacts } from '@/interfaces/procedures/ProcedureFacts'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { lastCatalog } from '@/interfaces/routing/catalog-memory'
import { Link } from '@/interfaces/routing/Link'
import { OFFICES, officeStatus, VIRTUAL_DESK_URL, type Office } from '@/interfaces/site/offices'
import { OpenStatus } from '@/interfaces/site/OpenStatus'
import { CONTAINER, SiteLayout } from '@/interfaces/site/SiteLayout'
import { TONE_SOFT, topicTone } from '@/interfaces/site/tones'

import { NotFoundContent } from './NotFoundPage'

function AmendmentNotice({ procedure }: { procedure: Procedure }) {
  const { ref, inView } = useInViewport<HTMLDivElement>({ once: true, amount: 0.6 })
  if (!procedure.amendment) return null
  return (
    <div
      ref={ref}
      role="note"
      className={cx(
        'r9-notice bg-warn-soft mb-6 flex gap-3 rounded-[0.75rem] px-4 py-3 text-sm',
        inView && 'is-in',
      )}
    >
      <CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" className="text-warn shrink-0" />
      {procedure.amendment === 'removed' ? (
        <p>
          <b className="font-semibold">La Ordenanza 535 dispone eliminar este trámite.</b> Su
          vigencia aún no se ha verificado (falta confirmar la ratificación y publicación). Antes de
          iniciarlo, confirma en la Municipalidad.
        </p>
      ) : (
        <p>
          <b className="font-semibold">La Ordenanza 535 modifica este trámite</b> y podría cambiar
          su costo. Aquí se muestran los datos del TUPA 2024; confirma el monto vigente.
        </p>
      )}
    </div>
  )
}

/** Sede con su estado (punto que late si está abierta) y el próximo cambio calculado. */
function PlaceRow({ officeId }: { officeId: Office['id'] }) {
  const now = useMinuteClock()
  const office = OFFICES.find((candidate) => candidate.id === officeId)
  if (!office) return null
  const { next } = officeStatus(office, now)
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <span>
        {office.name}
        {next && <span className="text-ink-muted block text-xs">{next}</span>}
      </span>
      <OpenStatus officeId={officeId} pulse />
    </li>
  )
}

/** Botón principal: magnético y con un brillo que lo cruza (solo con mouse). */
function AskAssistantLink({ procedure }: { procedure: Procedure }) {
  const magnet = useMagnetic(5)
  return (
    <Link
      ref={magnet}
      to={{ name: 'chat', question: `¿Qué necesito para el trámite «${procedure.name}»?` }}
      className="fx-magnet fx-shine no-print bg-action text-on-action hover:bg-action-hover rounded-control inline-flex min-h-11 items-center justify-center px-4 py-2 text-center font-medium"
    >
      <span className="fx-magnet-label">
        <MessageSquareText size={18} aria-hidden="true" className="shrink-0" />
        Preguntar al asistente sobre este trámite
      </span>
    </Link>
  )
}

function ProcedureDetail({ procedure }: { procedure: Procedure }) {
  // El punto de «Abierto ahora» late solo mientras la sección está a la vista.
  const { ref: placesRef, inView: placesVisible } = useInViewport<HTMLElement>()
  return (
    <article>
      <nav
        aria-label="Ruta"
        className="text-ink-muted flex flex-wrap items-center gap-1.5 pt-8 text-sm"
      >
        <Link
          to={{ name: 'home' }}
          className="text-brand inline-flex items-center justify-center hover:underline pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        >
          Inicio
        </Link>
        <span aria-hidden="true">›</span>
        {/* Vuelve a la lista tal como se dejó: tema, búsqueda, orden y filtro. */}
        <Link
          to={lastCatalog()}
          className="text-brand inline-flex items-center justify-center hover:underline pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        >
          Trámites
        </Link>
        <span aria-hidden="true">›</span>
        <Link
          to={{ name: 'catalog', topic: procedure.topic }}
          className="text-brand inline-flex items-center justify-center hover:underline pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        >
          {procedure.topic}
        </Link>
      </nav>
      <h1
        data-vt-share-target="tram-titulo"
        className="mt-3 w-fit max-w-full text-2xl leading-tight font-semibold tracking-tight text-balance md:text-3xl"
      >
        {procedure.name}
      </h1>
      <p className="mt-3 flex flex-wrap gap-1.5 text-xs">
        <span className={cx(TONE_SOFT[topicTone(procedure.topic)], 'rounded-full px-2.5 py-0.5')}>
          {procedure.topic}
        </span>
        <span className="bg-sunken text-ink-muted rounded-full px-2.5 py-0.5">
          {procedure.kind} · código {procedure.code}
        </span>
      </p>

      <ProcedureFacts procedure={procedure} />

      <AmendmentNotice procedure={procedure} />

      <div className="grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <ProcedureChecklist procedure={procedure} />
        <div className="grid gap-4">
          <section
            aria-labelledby="de-que-trata"
            className="border-line bg-surface rounded-panel border p-5"
          >
            <h2 id="de-que-trata" className="text-lg font-semibold">
              ¿De qué trata?
            </h2>
            <p className="text-ink-muted mt-2 text-[0.9375rem] leading-relaxed">
              {summarize(procedure.description) || 'Sin descripción en el TUPA.'}
            </p>
          </section>
          <section
            ref={placesRef}
            aria-labelledby="donde"
            className={cx(
              'border-line bg-surface rounded-panel border p-5',
              placesVisible && 'r9-places-live',
            )}
          >
            <h2 id="donde" className="text-lg font-semibold">
              Dónde presentarlo
            </h2>
            <ul className="divide-line mt-2 divide-y text-[0.9375rem]">
              <PlaceRow officeId="palacio" />
              <PlaceRow officeId="estadio" />
              <li className="flex items-center justify-between gap-3 py-2">
                Mesa de partes virtual
                <a
                  href={VIRTUAL_DESK_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-brand inline-flex items-center justify-center text-sm underline underline-offset-4 pointer-coarse:min-h-11 pointer-coarse:min-w-11"
                >
                  Abrir
                </a>
              </li>
            </ul>
            <Link
              to={{ name: 'offices' }}
              className="text-brand mt-2 inline-flex items-center text-sm font-medium hover:underline pointer-coarse:min-h-11"
            >
              Ver horarios
            </Link>
          </section>
          <AskAssistantLink procedure={procedure} />
        </div>
      </div>

      <p className="text-ink-muted mt-8 text-xs">
        Fuente: TUPA 2024 (Ordenanza 505-2024/MDC), página {procedure.page} del documento publicado.
        Los requisitos se muestran tal como figuran en la ficha.
      </p>
    </article>
  )
}

export function ProcedurePage({ code }: { code: string }) {
  const { state, retry } = useProcedures()
  const procedure =
    state.status === 'ready' ? state.procedures.find((item) => item.code === code) : undefined

  if (state.status === 'ready' && !procedure) {
    return (
      <SiteLayout current="catalog">
        <NotFoundContent
          title="No encontramos ese trámite"
          message="Puede que el código esté incompleto o que el trámite ya no figure en el catálogo."
        />
      </SiteLayout>
    )
  }

  return (
    <SiteLayout current="catalog">
      <div className={CONTAINER}>
        {procedure && <ProcedureDetail procedure={procedure} />}
        {state.status === 'loading' && (
          <div role="status" aria-label="Cargando trámite" className="space-y-4 pt-10">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="rounded-panel h-24" />
            <Skeleton className="rounded-panel h-64" />
          </div>
        )}
        {state.status === 'error' && (
          <div role="alert" className="py-16 text-center">
            <p>No se pudo cargar el trámite. Revisa tu conexión.</p>
            <Button variant="secondary" className="mt-4" onClick={retry}>
              Reintentar
            </Button>
          </div>
        )}
      </div>
    </SiteLayout>
  )
}
