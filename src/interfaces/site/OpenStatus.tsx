import { cx } from '@/interfaces/components/ui/cx'
import { useMinuteClock } from '@/interfaces/hooks/useMinuteClock'

import { isOpen, OFFICES, type Office } from './offices'

/** «Abierto ahora» o «Cerrado ahora» según la hora del dispositivo (no contempla feriados). */
export function OpenStatus({
  officeId,
  pulse = false,
}: {
  officeId: Office['id']
  /** Con la sede abierta, el punto late (ficha del trámite). */
  pulse?: boolean
}) {
  const now = useMinuteClock()
  const office = OFFICES.find((candidate) => candidate.id === officeId)
  const open = office ? isOpen(office, now) : false

  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        open ? 'bg-ok-soft text-ok' : 'bg-sunken text-ink-muted',
      )}
    >
      <span
        aria-hidden="true"
        className={cx('size-1.5 rounded-full bg-current', pulse && open && 'r9-pulse-dot')}
      />
      {open ? 'Abierto ahora' : 'Cerrado ahora'}
    </span>
  )
}
