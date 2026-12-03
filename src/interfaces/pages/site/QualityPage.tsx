import { KeyRound, LogOut, RotateCw } from 'lucide-react'
import { useEffect, useState, type SyntheticEvent, type ReactNode } from 'react'

import { QUALITY_PERIODS } from '@/application/rating-feedback'
import { QualityError, RATING_REASON_LABEL, type QualitySummary } from '@/domain'
import { Button } from '@/interfaces/components/ui/Button'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { useServices } from '@/interfaces/services'
import { CONTAINER, PageHeading, SiteLayout } from '@/interfaces/site/SiteLayout'

const KEY_STORAGE = 'carabayllo-chat:quality-key'
const CARD = 'border-line bg-surface rounded-panel border'

const decimal = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 })
const integer = new Intl.NumberFormat('es-PE')
const shortDate = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short' })

function readKey(): string {
  try {
    return sessionStorage.getItem(KEY_STORAGE) ?? ''
  } catch {
    return ''
  }
}

function storeKey(value: string) {
  try {
    if (value) sessionStorage.setItem(KEY_STORAGE, value)
    else sessionStorage.removeItem(KEY_STORAGE)
  } catch {
    // Sin almacenamiento la clave se pide en cada visita.
  }
}

/** Resultado de una consulta; `request` indica a qué clave, periodo e intento corresponde. */
type Result =
  | { readonly request: string; readonly status: 'ready'; readonly summary: QualitySummary }
  | { readonly request: string; readonly status: 'error'; readonly error: QualityError }

function toQualityError(error: unknown): QualityError {
  if (error instanceof QualityError) return error
  return new QualityError('unavailable', 'El resumen no está disponible en este momento.', {
    cause: error,
  })
}

/** Panel interno: no figura en el menú y requiere la clave definida en el backend. */
export function QualityPage() {
  const { getQualitySummary } = useServices()
  const [accessKey, setAccessKey] = useState(readKey)
  const [days, setDays] = useState<number>(QUALITY_PERIODS[0])
  const [result, setResult] = useState<Result | undefined>()
  const [keyError, setKeyError] = useState<string | undefined>()
  const [attempt, setAttempt] = useState(0)
  const request = `${accessKey}|${String(days)}|${String(attempt)}`
  // Mientras no llega el resultado de la consulta actual, se muestra la carga.
  const current = result?.request === request ? result : undefined

  useEffect(() => {
    if (!accessKey) return
    const controller = new AbortController()
    getQualitySummary.execute(accessKey, days, controller.signal).then(
      (summary) => {
        setResult({ request, status: 'ready', summary })
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        const qualityError = toQualityError(error)
        if (qualityError.code === 'unauthorized') {
          storeKey('')
          setAccessKey('')
          setKeyError(qualityError.message)
          return
        }
        setResult({ request, status: 'error', error: qualityError })
      },
    )
    return () => {
      controller.abort()
    }
  }, [accessKey, days, request, getQualitySummary])

  function signIn(value: string) {
    setKeyError(undefined)
    storeKey(value)
    setAccessKey(value)
  }

  function signOut() {
    storeKey('')
    setAccessKey('')
    setResult(undefined)
  }

  return (
    <SiteLayout>
      <div className={CONTAINER}>
        <PageHeading
          title="Calidad de las respuestas"
          lead="Sirve para detectar respuestas flojas y documentos que faltan en la base."
        />

        {!accessKey ? (
          <KeyForm onSubmit={signIn} error={keyError} />
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div role="group" aria-label="Periodo" className="flex gap-2">
                {QUALITY_PERIODS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={days === value}
                    onClick={() => {
                      setDays(value)
                    }}
                    className="border-line hover:bg-sunken aria-pressed:bg-action aria-pressed:border-action aria-pressed:text-on-action rounded-full border px-3.5 py-1.5 text-sm transition-colors"
                  >
                    Últimos {value} días
                  </button>
                ))}
              </div>
              <Button variant="ghost" onClick={signOut}>
                <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                Salir
              </Button>
            </div>

            {current?.status === 'ready' ? (
              <Summary summary={current.summary} />
            ) : current?.status === 'error' ? (
              <div role="alert" className={cx(CARD, 'p-6')}>
                <p className="font-semibold">{current.error.message}</p>
                {current.error.code === 'disabled' ? (
                  <p className="text-ink-muted mt-1 text-sm">
                    Falta configurar QUALITY_ACCESS_KEY en el backend.
                  </p>
                ) : (
                  <Button
                    variant="secondary"
                    className="mt-4"
                    onClick={() => {
                      setAttempt((value) => value + 1)
                    }}
                  >
                    <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
                    Reintentar
                  </Button>
                )}
              </div>
            ) : (
              <div role="status" aria-label="Cargando el resumen" className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((index) => (
                    <Skeleton key={index} className="h-28" />
                  ))}
                </div>
                <Skeleton className="h-56" />
              </div>
            )}
          </>
        )}
      </div>
    </SiteLayout>
  )
}

function KeyForm({
  onSubmit,
  error,
}: {
  onSubmit: (key: string) => void
  error?: string | undefined
}) {
  const [value, setValue] = useState('')

  function submit(event: SyntheticEvent) {
    event.preventDefault()
    const key = value.trim()
    if (key) onSubmit(key)
  }

  return (
    <form onSubmit={submit} className={cx(CARD, 'max-w-md p-6')}>
      <p className="flex items-center gap-2 font-semibold">
        <KeyRound size={18} strokeWidth={1.75} aria-hidden="true" className="text-brand" />
        Acceso del equipo
      </p>
      <p className="text-ink-muted mt-1 text-sm">
        El resumen incluye preguntas de vecinos. Escribe la clave para verlo; se olvida al cerrar la
        pestaña.
      </p>
      <label htmlFor="quality-key" className="mt-4 block text-sm font-medium">
        Clave de acceso
      </label>
      <input
        id="quality-key"
        type="password"
        autoComplete="off"
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
        }}
        aria-invalid={error !== undefined}
        aria-describedby={error ? 'quality-key-error' : undefined}
        className="border-line-strong bg-paper rounded-control focus:border-brand mt-1.5 h-10 w-full border px-3 transition-[border-color,box-shadow] outline-none focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_22%,transparent)]"
      />
      {error && (
        <p id="quality-key-error" role="alert" className="text-danger mt-2 text-sm">
          {error}
        </p>
      )}
      <Button type="submit" className="mt-4" disabled={!value.trim()}>
        Ver resumen
      </Button>
    </form>
  )
}

function Kpi({ label, value, detail }: { label: string; value: ReactNode; detail: ReactNode }) {
  return (
    <div className={cx(CARD, 'p-5')}>
      <p className="text-ink-muted text-sm">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="text-ink-muted mt-1 text-sm">{detail}</p>
    </div>
  )
}

function Bar({ value, max }: { value: number; max: number }) {
  const width = max > 0 ? Math.max(2, (value / max) * 100) : 0
  return (
    <span className="bg-sunken block h-2 w-full overflow-hidden rounded-full" aria-hidden="true">
      <span className="bg-brand block h-full rounded-full" style={{ width: `${String(width)}%` }} />
    </span>
  )
}

function Summary({ summary }: { summary: QualitySummary }) {
  const lowShare = summary.rated > 0 ? Math.round((summary.lowRated / summary.rated) * 100) : 0
  const maxStars = Math.max(0, ...summary.distribution.map((item) => item.count))
  const maxUnanswered = Math.max(0, ...summary.unanswered.map((item) => item.count))
  const distribution = [...summary.distribution].sort((a, b) => b.stars - a.stars)

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="Consultas"
          value={integer.format(summary.questions)}
          detail={`${decimal.format(summary.questions / summary.days)} por día en promedio`}
        />
        <Kpi
          label="Calificación promedio"
          value={summary.averageStars === undefined ? '—' : decimal.format(summary.averageStars)}
          detail={`de 5 · ${integer.format(summary.rated)} calificadas`}
        />
        <Kpi
          label="Calificadas con 1 o 2 estrellas"
          value={`${String(lowShare)} %`}
          detail={`${integer.format(summary.lowRated)} respuestas`}
        />
        <Kpi
          label="Sin respuesta en los documentos"
          value={integer.format(summary.noInformation)}
          detail={`y ${integer.format(summary.outOfScope)} fuera de los trámites`}
        />
      </div>

      <section aria-labelledby="dist-title" className={cx(CARD, 'p-5')}>
        <h2 id="dist-title" className="font-semibold">
          Distribución de calificaciones
        </h2>
        <table className="mt-3 w-full text-sm">
          <thead className="sr-only">
            <tr>
              <th>Estrellas</th>
              <th>Proporción</th>
              <th>Respuestas</th>
            </tr>
          </thead>
          <tbody>
            {distribution.map(({ stars, count }) => (
              <tr key={stars}>
                <th
                  scope="row"
                  className="w-24 py-1.5 pr-3 text-left font-normal whitespace-nowrap"
                >
                  {stars} {stars === 1 ? 'estrella' : 'estrellas'}
                </th>
                <td className="py-1.5">
                  <Bar value={count} max={maxStars} />
                </td>
                <td className="w-14 py-1.5 pl-3 text-right tabular-nums">
                  {integer.format(count)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="worst-title" className={cx(CARD, 'p-5')}>
          <h2 id="worst-title" className="font-semibold">
            Respuestas peor calificadas
          </h2>
          {summary.worst.length === 0 ? (
            <p className="text-ink-muted mt-2 text-sm">
              No hubo calificaciones bajas en el periodo.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-ink-muted border-line border-b">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Pregunta</th>
                    <th className="py-2 pr-3 font-medium">Motivo</th>
                    <th className="py-2 pr-3 text-right font-medium">Estrellas</th>
                    <th className="py-2 text-right font-medium">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-line divide-y">
                  {summary.worst.map((item, index) => (
                    <tr
                      key={`${item.ratedAt.toISOString()}-${String(index)}`}
                      className="align-top"
                    >
                      <td className="py-2.5 pr-3">
                        {item.question}
                        {item.comment && (
                          <span className="text-ink-muted mt-0.5 block">«{item.comment}»</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        {item.reason ? RATING_REASON_LABEL[item.reason] : 'Sin motivo'}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{item.stars}</td>
                      <td className="text-ink-muted py-2.5 text-right whitespace-nowrap">
                        {shortDate.format(item.ratedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="unanswered-title" className={cx(CARD, 'p-5')}>
          <h2 id="unanswered-title" className="font-semibold">
            Preguntas sin respuesta en los documentos
          </h2>
          <p className="text-ink-muted mt-1 text-sm">Pistas de documentos que faltan en la base.</p>
          {summary.unanswered.length === 0 ? (
            <p className="text-ink-muted mt-3 text-sm">Ninguna en el periodo.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {summary.unanswered.map((item) => (
                <li key={item.question}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span>{item.question}</span>
                    <span className="text-ink-muted shrink-0 tabular-nums">
                      {item.count} {item.count === 1 ? 'vez' : 'veces'}
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <Bar value={item.count} max={maxUnanswered} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
