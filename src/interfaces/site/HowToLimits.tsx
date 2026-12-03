import { MessageSquareText } from 'lucide-react'
import type { CSSProperties } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { useMagnetic } from '@/interfaces/fx/cursor-effects'
import { useInViewport } from '@/interfaces/hooks/useInViewport'
import { Link } from '@/interfaces/routing/Link'

const LIMITS = [
  'No presenta trámites ni recibe documentos.',
  'No consulta tu expediente, tus deudas ni tus pagos.',
  'No reemplaza la orientación oficial: si algo no está en sus documentos, te lo dirá en lugar de adivinar.',
] as const

/**
 * Cierre de «Cómo usar», después del recorrido con los tres pasos: «Lo que el asistente no hace»
 * (las cruces se dibujan al aparecer) y la invitación a hacer la primera pregunta.
 */
export function HowToLimits() {
  const { ref: limitsRef, inView: limitsShown } = useInViewport<HTMLUListElement>({
    once: true,
    amount: 0.3,
  })
  const magnet = useMagnetic(5)

  return (
    <>
      <section aria-labelledby="limites" className="bg-sunken rounded-panel p-5">
        <h2 id="limites" className="font-semibold">
          Lo que el asistente no hace
        </h2>
        <ul ref={limitsRef} className={cx('howto-limits', limitsShown && 'is-in')}>
          {LIMITS.map((limit, index) => (
            <li key={limit} style={{ '--i': index } as CSSProperties}>
              <span className="howto-x" aria-hidden="true">
                <svg viewBox="0 0 12 12">
                  <path d="M2 2 L10 10" />
                  <path d="M10 2 L2 10" />
                </svg>
              </span>
              <span>{limit}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="border-line bg-surface rounded-panel howto-cta border">
        <p>
          <b className="font-semibold">¿Listo para tu primera pregunta?</b>
          <span className="text-ink-muted block">
            Escribe con tus palabras; no necesitas el nombre exacto del trámite.
          </span>
        </p>
        <Link
          ref={magnet}
          to={{ name: 'chat' }}
          className="fx-magnet fx-shine bg-action text-on-action hover:bg-action-hover rounded-control inline-flex min-h-11 items-center justify-center px-4 py-2 text-center font-medium"
        >
          <span className="fx-magnet-label">
            <MessageSquareText size={18} aria-hidden="true" className="shrink-0" />
            Preguntar al asistente
          </span>
        </Link>
      </div>
    </>
  )
}
