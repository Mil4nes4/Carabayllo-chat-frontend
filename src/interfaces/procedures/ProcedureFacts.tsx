import type { CSSProperties, ReactNode } from 'react'

import type { Procedure } from '@/domain'
import { cx } from '@/interfaces/components/ui/cx'
import { useCardLight } from '@/interfaces/fx/cursor-effects'
import { useCountUp } from '@/interfaces/hooks/useCountUp'
import { useInViewport } from '@/interfaces/hooks/useInViewport'

import { termSquares } from './detail-effects'
import { formatFee, formatSoles, formatTerm } from './format'

function Fact({
  label,
  index,
  children,
  extra,
}: {
  label: string
  index: number
  children: ReactNode
  extra?: ReactNode
}) {
  // Luz que sigue al puntero (borde y fondo) e inclinación 3D leve; solo con mouse.
  const light = useCardLight({ tilt: 3 })
  return (
    <div
      ref={light}
      className="r9-fact fx-light fx-tilt bg-sunken rounded-[0.75rem] px-4 py-3"
      style={{ '--i': index } as CSSProperties}
    >
      <dt className="text-ink-muted text-xs">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{children}</dd>
      {extra}
    </div>
  )
}

/** Costo que cuenta desde S/ 0.00 hasta el monto real (en céntimos, para no perder decimales). */
function FeeValue({ procedure, run }: { procedure: Procedure; run: boolean }) {
  const cents = procedure.fee.kind === 'amount' ? Math.round(procedure.fee.soles * 100) : undefined
  const shown = useCountUp(cents, run)
  if (shown === undefined) return <span className="r9-big">{formatFee(procedure)}</span>
  return (
    <>
      <span className="sr-only">{formatFee(procedure)}</span>
      <span aria-hidden="true" className="r9-big">
        {formatSoles(shown / 100)}
      </span>
    </>
  )
}

/** Plazo que cuenta hasta su valor, con un cuadrito por día hábil (decorativo). */
function TermValue({ procedure, run }: { procedure: Procedure; run: boolean }) {
  const days = procedure.termDays
  const shown = useCountUp(days, run)
  if (days === undefined || shown === undefined) {
    return <span className="r9-big">{formatTerm(procedure)}</span>
  }
  const { squares, extra } = termSquares(days)
  return (
    <>
      <span className="sr-only">{formatTerm(procedure)}</span>
      <span aria-hidden="true">
        <span className="r9-big">{shown}</span>{' '}
        <span className="r9-unit">{days === 1 ? 'día hábil' : 'días hábiles'}</span>
      </span>
      {squares > 0 && (
        <span aria-hidden="true" className="r9-days">
          {Array.from({ length: squares }, (_, i) => (
            <i key={String(i)} style={{ '--i': i } as CSSProperties} />
          ))}
          {extra > 0 && <span className="r9-unit r9-days-extra">+{extra}</span>}
        </span>
      )}
    </>
  )
}

/** Sello con check que «cae» sobre la calificación «Aprobación automática» (decorativo). */
function ApprovalStamp() {
  return (
    <svg className="r9-stamp-mini" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle
        cx="20"
        cy="20"
        r="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <path
        d="m13.5 20 4.5 4.5 8.5-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Las cuatro tarjetas de datos de la ficha: costo, plazo, calificación y quién lo aprueba. */
export function ProcedureFacts({ procedure }: { procedure: Procedure }) {
  const { ref, inView } = useInViewport<HTMLDListElement>({ once: true, amount: 0.4 })
  // El sello con check solo acompaña a la aprobación automática (se aprueba al presentarlo).
  const automatic = procedure.approval === 'Aprobación automática'

  return (
    <dl
      ref={ref}
      className={cx('r9-facts my-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4', inView && 'is-in')}
    >
      <Fact label="Costo" index={0}>
        <FeeValue procedure={procedure} run={inView} />
      </Fact>
      <Fact label="Plazo de atención" index={1}>
        <TermValue procedure={procedure} run={inView} />
      </Fact>
      <Fact label="Calificación" index={2} extra={automatic ? <ApprovalStamp /> : undefined}>
        <span className={automatic ? 'r9-approval' : undefined}>
          {procedure.approval || 'No indica'}
        </span>
      </Fact>
      <Fact label="Lo aprueba" index={3}>
        <span className="text-sm">{procedure.office || 'No indica'}</span>
      </Fact>
    </dl>
  )
}
