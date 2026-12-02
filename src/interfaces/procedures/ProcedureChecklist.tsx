import { Check, ChevronDown, Copy, Printer } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import type { Procedure } from '@/domain'
import { Button } from '@/interfaces/components/ui/Button'
import { cx } from '@/interfaces/components/ui/cx'

import { needsReadMore, READ_MORE_LINES } from './detail-effects'
import { checklistText } from './format'
import { useChecklist } from './useChecklist'

const EASE_OUT = [0.2, 0.8, 0.2, 1] as const

/** Número que rueda: el valor viejo sale hacia arriba (o abajo) y el nuevo entra. Decorativo. */
function RollingNumber({ value }: { value: number }) {
  const reduce = useReducedMotion()
  const [roll, setRoll] = useState({ value, dir: 1 })
  // Ajuste durante el render: la dirección depende del valor anterior.
  if (roll.value !== value) setRoll({ value, dir: value >= roll.value ? 1 : -1 })

  if (reduce) return <span className="r9-roll">{value}</span>
  return (
    <span className="r9-roll">
      <AnimatePresence initial={false} custom={roll.dir}>
        <m.span
          key={value}
          custom={roll.dir}
          variants={{
            enter: (dir: number) => ({ y: `${String(100 * dir)}%`, opacity: 0 }),
            center: { y: '0%', opacity: 1 },
            exit: (dir: number) => ({ y: `${String(-100 * dir)}%`, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: EASE_OUT }}
        >
          {value}
        </m.span>
      </AnimatePresence>
    </span>
  )
}

/** Un requisito: casilla que se dibuja, fila que se barre, texto tachado y «Leer completo». */
function Requirement({
  text,
  checked,
  onToggle,
}: {
  text: string
  checked: boolean
  onToggle: () => void
}) {
  const id = useId()
  const reduce = useReducedMotion()
  const textRef = useRef<HTMLSpanElement>(null)
  const [measure, setMeasure] = useState({ long: false, collapsed: 0 })
  const [open, setOpen] = useState(false)
  // Recorte a tres líneas: se quita al abrir y se repone cuando termina de cerrarse.
  const [clamped, setClamped] = useState(true)

  useEffect(() => {
    const element = textRef.current
    if (!element) return
    const update = () => {
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || 22
      setMeasure({
        long: needsReadMore(element.scrollHeight, lineHeight),
        collapsed: lineHeight * READ_MORE_LINES,
      })
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])

  const showToggle = measure.long || open
  return (
    <li className={cx('r9-req', checked && 'is-done')}>
      <label className="r9-req-row pointer-coarse:min-h-11">
        <input type="checkbox" checked={checked} onChange={onToggle} className="r9-req-in" />
        <span className="r9-box" aria-hidden="true">
          <svg viewBox="0 0 18 18">
            <path d="M4 9.5l3.2 3.2L14 6" />
          </svg>
        </span>
        <m.span
          className="r9-req-wrap"
          initial={false}
          animate={showToggle ? { height: open ? 'auto' : measure.collapsed } : { height: 'auto' }}
          transition={{ duration: reduce ? 0 : 0.38, ease: EASE_OUT }}
          onAnimationComplete={() => {
            if (!open) setClamped(true)
          }}
        >
          <span ref={textRef} id={id} className={cx('r9-req-text', clamped && 'is-clamped')}>
            <span className="r9-strike">{text}</span>
          </span>
        </m.span>
      </label>
      {showToggle && (
        <button
          type="button"
          className="r9-read-more"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            if (!open) setClamped(false)
            setOpen(!open)
          }}
        >
          {open ? 'Leer menos' : 'Leer completo'}
          <ChevronDown size={13} aria-hidden="true" />
        </button>
      )}
    </li>
  )
}

/** Sello ámbar que cae cuando todo está listo (del prototipo de la ronda 9). Decorativo. */
function ReadyStamp({ complete }: { complete: boolean }) {
  return (
    <svg
      className={cx('r9-ready-stamp', complete && 'is-on')}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle
        cx="50"
        cy="50"
        r="38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      <text
        x="50"
        y="49"
        textAnchor="middle"
        fontSize="17"
        fontWeight="800"
        fill="currentColor"
        letterSpacing="2"
      >
        LISTO
      </text>
      <text
        x="50"
        y="63"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="700"
        fill="currentColor"
        letterSpacing="1"
      >
        PARA PRESENTAR
      </text>
    </svg>
  )
}

const COPIED_MS = 1800
const COPIED_MESSAGE = 'Lista copiada al portapapeles'

/** Globo que sale del botón «Copiar lista». Fijo a la ventana y sin salirse de sus bordes. */
function CopiedBubble({ anchor }: { anchor: DOMRect }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const bubble = ref.current
    if (!bubble) return
    const center = anchor.left + anchor.width / 2
    const width = bubble.offsetWidth
    const left = Math.min(Math.max(center - width / 2, 8), window.innerWidth - width - 8)
    bubble.style.left = `${String(left)}px`
    bubble.style.top = `${String(anchor.top - bubble.offsetHeight - 10)}px`
    bubble.style.setProperty('--arrow-x', `${String(center - left)}px`)
  }, [anchor])

  return (
    <m.div
      ref={ref}
      className="r9-bubble"
      aria-hidden="true"
      initial={reduce ? false : { y: 8, scale: 0.4, opacity: 0 }}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { y: -6, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 520, damping: 26 }}
    >
      {COPIED_MESSAGE}
    </m.div>
  )
}

function CopyListButton({ procedure }: { procedure: Procedure }) {
  const [anchor, setAnchor] = useState<DOMRect>()

  useEffect(() => {
    if (!anchor) return
    const timer = window.setTimeout(() => {
      setAnchor(undefined)
    }, COPIED_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [anchor])

  async function copy(button: HTMLButtonElement) {
    try {
      await navigator.clipboard.writeText(checklistText(procedure))
      setAnchor(button.getBoundingClientRect())
    } catch {
      setAnchor(undefined)
    }
  }

  const copied = anchor !== undefined
  return (
    <>
      <Button
        variant="secondary"
        className={cx('r9-copy', copied && 'is-copied')}
        onClick={(event) => {
          void copy(event.currentTarget)
        }}
      >
        <span className="r9-copy-icon" aria-hidden="true">
          <Copy size={16} className="r9-copy-no" />
          <Check size={16} strokeWidth={2.4} className="r9-copy-yes" />
        </span>
        <span className="r9-copy-text">
          <span className="r9-copy-a">Copiar lista</span>
          <span className="r9-copy-b" aria-hidden="true">
            Lista copiada
          </span>
        </span>
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? COPIED_MESSAGE : ''}
      </span>
      {createPortal(
        <AnimatePresence>
          {anchor && <CopiedBubble key={anchor.top + anchor.left} anchor={anchor} />}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}

/** «Lista para llevar»: requisitos con casilla, avance por segmentos y sello al completar. */
export function ProcedureChecklist({ procedure }: { procedure: Procedure }) {
  const { checked, toggle, done, total, complete, label } = useChecklist(
    procedure.code,
    procedure.requirements.length,
  )

  return (
    <section
      aria-labelledby="lista"
      className={cx(
        'r9-checklist border-line bg-surface rounded-panel relative border p-5',
        complete && 'is-complete',
      )}
    >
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
              <Requirement
                key={String(index)}
                text={requirement}
                checked={checked[index] ?? false}
                onToggle={() => {
                  toggle(index)
                }}
              />
            ))}
          </ul>
          <div
            className="r9-progress"
            role="progressbar"
            aria-label="Requisitos listos"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            aria-valuetext={label}
          >
            {checked.map((value, index) => (
              <i key={String(index)} className={value ? 'is-on' : undefined} />
            ))}
          </div>
          <p className="r9-count">
            <span aria-hidden="true">
              {complete ? (
                <b className="text-brand font-semibold">Todo listo para presentar.</b>
              ) : (
                <>
                  <RollingNumber value={done} /> de {total} listos
                </>
              )}
            </span>
            <span aria-live="polite" className="sr-only">
              {label}
            </span>
          </p>
          <ReadyStamp complete={complete} />
        </>
      )}
      <div className={cx('no-print mt-4 flex flex-wrap gap-2', total > 0 && 'r9-actions-room')}>
        <Button
          variant="secondary"
          onClick={() => {
            window.print()
          }}
        >
          <Printer size={16} aria-hidden="true" /> Imprimir
        </Button>
        <CopyListButton procedure={procedure} />
      </div>
    </section>
  )
}
