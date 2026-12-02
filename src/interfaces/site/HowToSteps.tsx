import { MessageSquareText } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { useCardLight, useMagnetic } from '@/interfaces/fx/cursor-effects'
import { useInViewport } from '@/interfaces/hooks/useInViewport'
import { AskStepArt, PresentStepArt, SourcesStepArt } from '@/interfaces/illustrations/StateArt'
import { supportsScrollTimelines } from '@/interfaces/motion/environment'
import { Link } from '@/interfaces/routing/Link'

import { railProgress, READING_LINE, sameMarks, stepMarks, type StepMark } from './how-to-rail'

const CARD = 'border-line bg-surface rounded-panel border'

const STEPS: readonly { title: string; text: string; Art: typeof AskStepArt }[] = [
  {
    title: 'Pregunta con tus palabras',
    text: 'Menciona el trámite y tu caso: «¿Qué necesito para una licencia de funcionamiento de una bodega?». Si no sabes el nombre exacto, describe lo que quieres hacer.',
    Art: AskStepArt,
  },
  {
    title: 'Revisa las fuentes',
    text: 'Debajo de cada respuesta aparecen los documentos usados, con su página y su vigencia. Ábrelos si un monto o un plazo es importante para ti.',
    Art: SourcesStepArt,
  },
  {
    title: 'Confirma y presenta en la Municipalidad',
    text: 'El asistente orienta, pero el trámite se presenta en la mesa de partes (en persona o virtual). Ahí te confirmarán el monto vigente.',
    Art: PresentStepArt,
  },
]

const LIMITS = [
  'No presenta trámites ni recibe documentos.',
  'No consulta tu expediente, tus deudas ni tus pagos.',
  'No reemplaza la orientación oficial: si algo no está en sus documentos, te lo dirá en lugar de adivinar.',
] as const

/** Un paso: número que se vuelve check al pasarlo y tarjeta con luz e inclinación leve. */
function Step({
  index,
  mark,
  title,
  text,
  Art,
}: (typeof STEPS)[number] & { index: number; mark: StepMark }) {
  const light = useCardLight({ tilt: 3 })
  return (
    <li className="howto-step" data-mark={mark}>
      <span className="howto-num" aria-hidden="true">
        <span className="howto-num-n">{index + 1}</span>
        <svg className="howto-num-ck" viewBox="0 0 18 18">
          <path d="M4 9.5l3.2 3.2L14 6" />
        </svg>
      </span>
      <div
        ref={light}
        className={cx(CARD, 'fx-light fx-tilt grid items-center gap-5 p-5 sm:grid-cols-[8rem_1fr]')}
      >
        <Art className="h-20 w-32" />
        <div>
          <h3 className="text-lg font-semibold">
            <span className="sr-only">Paso {index + 1}:</span> {title}
          </h3>
          <p className="text-ink-muted mt-1 leading-relaxed">{text}</p>
        </div>
      </div>
    </li>
  )
}

/**
 * «Los tres pasos, en detalle», «Lo que el asistente no hace» y la invitación final de «Cómo usar».
 * Un riel a la izquierda se llena con el scroll (con `animation-timeline` donde existe; si no, lo
 * calcula el script) y los números de los pasos se vuelven checks al pasar la línea de lectura.
 */
export function HowToSteps() {
  const { ref: boxRef, inView } = useInViewport<HTMLDivElement>()
  const { ref: limitsRef, inView: limitsShown } = useInViewport<HTMLUListElement>({
    once: true,
    amount: 0.3,
  })
  const magnet = useMagnetic(5)
  const [marks, setMarks] = useState<readonly StepMark[]>(() => STEPS.map(() => 'upcoming'))

  // Solo mientras los pasos se ven: lee sus posiciones una vez por cuadro al hacer scroll.
  useEffect(() => {
    const box = boxRef.current
    if (!inView || !box) return
    const scrollDriven = supportsScrollTimelines()
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * READING_LINE
      const boxes = [...box.querySelectorAll<HTMLElement>('.howto-step')].map((item) => {
        const rect = item.getBoundingClientRect()
        return { top: rect.top, height: rect.height }
      })
      const next = stepMarks(boxes, line)
      setMarks((previous) => (sameMarks(previous, next) ? previous : next))
      if (!scrollDriven) {
        const rect = box.getBoundingClientRect()
        box.style.setProperty('--p', railProgress(rect, line).toFixed(3))
      }
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [inView, boxRef])

  return (
    <>
      <div ref={boxRef} className="howto-steps">
        <span className="howto-rail" aria-hidden="true">
          <i />
        </span>
        <ol className="grid gap-3.5">
          {STEPS.map((step, index) => (
            <Step key={step.title} {...step} index={index} mark={marks[index] ?? 'upcoming'} />
          ))}
        </ol>
      </div>
      <section aria-labelledby="limites" className="bg-sunken rounded-panel mt-6 p-5">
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
      <div className={cx(CARD, 'howto-cta')}>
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
