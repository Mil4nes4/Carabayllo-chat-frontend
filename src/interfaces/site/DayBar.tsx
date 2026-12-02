import type { CSSProperties } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { useMinuteClock } from '@/interfaces/hooks/useMinuteClock'

import { clock, dayBar, OFFICES, type Office } from './offices'

const MARKS = [
  ['6:00', 0],
  ['12:00', 6 / 14],
  ['18:00', 12 / 14],
] as const

/**
 * Barra del día de una sede (de 06:00 a 20:00): la franja de atención de hoy y un marcador
 * «ahora» que avanza con el reloj del dispositivo (se mueve con `transform`). Para los lectores
 * de pantalla es una imagen con su resumen en palabras.
 */
export function DayBar({ officeId, className }: { officeId: Office['id']; className?: string }) {
  const now = useMinuteClock()
  const office = OFFICES.find((candidate) => candidate.id === officeId)
  if (!office) return null
  const bar = dayBar(office, now)
  const label = bar.range
    ? `Hoy, ${bar.day}, atiende de ${clock(bar.range[0])} a ${clock(bar.range[1])}. Ahora son las ${bar.time}.`
    : `Hoy, ${bar.day}, no atiende. Ahora son las ${bar.time}.`
  return (
    <div
      role="img"
      aria-label={label}
      className={cx('daybar', className)}
      style={
        {
          '--from': String(bar.band?.[0] ?? 0),
          '--to': String(bar.band?.[1] ?? 0),
          '--now': bar.now.toFixed(4),
        } as CSSProperties
      }
    >
      <div className="daybar-track">
        {bar.band && <span className="daybar-band" />}
        {bar.inView && (
          <span className="daybar-now">
            <i />
            <b>Ahora</b>
          </span>
        )}
      </div>
      <div className="daybar-marks" aria-hidden="true">
        {MARKS.map(([text, at]) => (
          <span key={text} style={{ left: `${String(at * 100)}%` }}>
            {text}
          </span>
        ))}
      </div>
    </div>
  )
}
