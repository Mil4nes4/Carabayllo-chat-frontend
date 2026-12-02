import { CircleAlert, Copy, MessageSquareText, Printer } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import type { Procedure } from '@/domain'
import { Button } from '@/interfaces/components/ui/Button'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { checklistText, formatFee, formatTerm, summarize } from '@/interfaces/procedures/format'
import { useChecklist } from '@/interfaces/procedures/useChecklist'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { VIRTUAL_DESK_URL } from '@/interfaces/site/offices'
import { OpenStatus } from '@/interfaces/site/OpenStatus'
import { CONTAINER, SiteLayout } from '@/interfaces/site/SiteLayout'
import { TONE_SOFT, topicTone } from '@/interfaces/site/tones'

import { NotFoundContent } from './NotFoundPage'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-sunken rounded-[0.75rem] px-4 py-3">
      <dt className="text-ink-muted text-xs">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{children}</dd>
    </div>
  )
}

function AmendmentNotice({ procedure }: { procedure: Procedure }) {
  if (!procedure.amendment) return null
  return (
    <div role="note" className="bg-warn-soft mb-6 flex gap-3 rounded-[0.75rem] px-4 py-3 text-sm">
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

function Checklist({ procedure }: { procedure: Procedure }) {
  const { checked, toggle, done, total } = useChecklist(
    procedure.code,
    procedure.requirements.length,
  )
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(checklistText(procedure))
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section aria-labelledby="lista" className="border-line bg-surface rounded-panel border p-5">
      <h2 id="lista" className="text-lg font-semibold">
        Lista para llevar
      </h2>
      <p className="text-ink-muted text-sm">
        Marca lo que ya tienes. Se guarda solo en este dispositivo.
      </p>
      {total === 0 ? (
        <p className="text-ink-muted mt-4 text-sm">Este trámite no indica requisitos en el TUPA.</p>
      ) : (
        <>
          <ul className="mt-3 grid gap-1">
            {procedure.requirements.map((requirement, index) => (
              <li key={String(index)}>
                <label className="hover:bg-sunken flex cursor-pointer items-start gap-3 rounded-[0.625rem] px-2.5 py-2 text-[0.9375rem] leading-snug pointer-coarse:min-h-11">
                  <input
                    type="checkbox"
                    checked={checked[index] ?? false}
                    onChange={() => {
                      toggle(index)
                    }}
                    className="accent-brand mt-0.5 size-[1.125rem] shrink-0"
                  />
                  <span className={checked[index] ? 'text-ink-muted line-through' : undefined}>
                    {requirement}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div
            className="bg-sunken mt-3 h-1.5 overflow-hidden rounded-full"
            role="progressbar"
            aria-label="Requisitos listos"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
          >
            <div
              className="bg-brand h-full rounded-full transition-[width]"
              style={{ width: `${String((100 * done) / total)}%` }}
            />
          </div>
          <p className="text-ink-muted mt-1.5 text-xs" aria-live="polite">
            {done === total
              ? 'Todo listo para presentar.'
              : `${String(done)} de ${String(total)} listos`}
          </p>
        </>
      )}
      <div className="no-print mt-4 flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            window.print()
          }}
        >
          <Printer size={16} aria-hidden="true" /> Imprimir
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            void copy()
          }}
        >
          <Copy size={16} aria-hidden="true" /> {copied ? 'Lista copiada' : 'Copiar lista'}
        </Button>
      </div>
    </section>
  )
}

function ProcedureDetail({ procedure }: { procedure: Procedure }) {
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
        <Link
          to={{ name: 'catalog' }}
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

      <dl className="my-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Fact label="Costo">{formatFee(procedure)}</Fact>
        <Fact label="Plazo de atención">{formatTerm(procedure)}</Fact>
        <Fact label="Calificación">{procedure.approval || 'No indica'}</Fact>
        <Fact label="Lo aprueba">
          <span className="text-sm">{procedure.office || 'No indica'}</span>
        </Fact>
      </dl>

      <AmendmentNotice procedure={procedure} />

      <div className="grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Checklist procedure={procedure} />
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
            aria-labelledby="donde"
            className="border-line bg-surface rounded-panel border p-5"
          >
            <h2 id="donde" className="text-lg font-semibold">
              Dónde presentarlo
            </h2>
            <ul className="divide-line mt-2 divide-y text-[0.9375rem]">
              <li className="flex items-center justify-between gap-3 py-2">
                Palacio Municipal <OpenStatus officeId="palacio" />
              </li>
              <li className="flex items-center justify-between gap-3 py-2">
                Estadio Ricardo Palma <OpenStatus officeId="estadio" />
              </li>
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
          <Link
            to={{ name: 'chat', question: `¿Qué necesito para el trámite «${procedure.name}»?` }}
            className="no-print bg-action text-on-action hover:bg-action-hover rounded-control inline-flex h-11 items-center justify-center gap-2 px-4 font-medium transition-colors"
          >
            <MessageSquareText size={18} aria-hidden="true" />
            Preguntar al asistente sobre este trámite
          </Link>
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
