import type { CSSProperties } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { useMinuteClock } from '@/interfaces/hooks/useMinuteClock'

import { nextChange, OFFICES, type Office } from './offices'
import { OpenStatus } from './OpenStatus'

const TICKS = Array.from({ length: 12 }, (_, i) => i)

/**
 * Reloj de línea cuyas agujas marcan la hora del dispositivo. La esfera se dibuja al aparecer;
 * las agujas giran con `transform` cuando cambia el minuto.
 */
export function OfficeClock({ className }: { className?: string }) {
  const now = useMinuteClock()
  const minutes = now.getMinutes()
  const hours = (now.getHours() % 12) + minutes / 60
  const label = `Hora actual: ${String(now.getHours()).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      className={cx('office-clock', className)}
      style={
        {
          '--h': `${String(hours * 30)}deg`,
          '--m': `${String(minutes * 6)}deg`,
        } as CSSProperties
      }
    >
      <circle className="office-clock-face" cx="24" cy="24" r="21" pathLength={1} />
      {TICKS.map((tick) => (
        <line
          key={tick}
          className="office-clock-tick"
          x1="24"
          y1={tick % 3 === 0 ? 5.5 : 6.5}
          x2="24"
          y2="8.5"
          transform={`rotate(${String(tick * 30)} 24 24)`}
        />
      ))}
      <line className="office-clock-hour" x1="24" y1="24" x2="24" y2="13.5" />
      <line className="office-clock-minute" x1="24" y1="24" x2="24" y2="9" />
      <circle className="office-clock-pin" cx="24" cy="24" r="1.6" />
    </svg>
  )
}

/** Estado en vivo de una sede: reloj, «Abierto ahora / Cerrado ahora» y cuánto falta para cambiar. */
export function OfficeLive({
  officeId,
  className,
}: {
  officeId: Office['id']
  className?: string
}) {
  const now = useMinuteClock()
  const office = OFFICES.find((candidate) => candidate.id === officeId)
  const change = office && nextChange(office, now)
  return (
    <div className={cx('office-live', className)}>
      <OfficeClock />
      <div className="min-w-0">
        <OpenStatus officeId={officeId} />
        {change && <p className="office-live-next">{change}</p>}
      </div>
    </div>
  )
}

/** Solo la frase del próximo cambio («Cierra en 2 h», «Abre mañana a las 08:00»). */
export function OfficeNextChange({ officeId }: { officeId: Office['id'] }) {
  const now = useMinuteClock()
  const office = OFFICES.find((candidate) => candidate.id === officeId)
  const change = office && nextChange(office, now)
  return change ? <span className="office-live-next block">{change}</span> : null
}
