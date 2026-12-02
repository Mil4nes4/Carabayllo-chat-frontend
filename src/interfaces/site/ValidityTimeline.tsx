import { Pause, Play } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import { useEffect, useId, useReducer, type CSSProperties } from 'react'

import { useInViewport } from '@/interfaces/hooks/useInViewport'
import { motionAllowed } from '@/interfaces/motion/environment'

import {
  AUTOPLAY_DELAY,
  DOC_STATUS_TEXT,
  initialTimeline,
  LAST_STEP,
  PLAY_INTERVAL,
  sceneDescription,
  TIMELINE_STEPS,
  timelineReducer,
  timelineScene,
  type TimelineDoc,
} from './validity-timeline'

const STATUS_COLOR: Record<TimelineDoc['status'], string> = {
  vigente: 'var(--ok)',
  no_verificado: 'var(--warn)',
  derogada: 'var(--danger)',
}

/** Estado escrito sobre cada documento (se ve solo cuando el documento ya llegó). */
function DocStatus({ x, doc }: { x: number; doc: TimelineDoc }) {
  return (
    <text
      x={x}
      y="24"
      textAnchor="middle"
      fill={STATUS_COLOR[doc.status]}
      className="vt-status"
      data-on={doc.visible || undefined}
    >
      {DOC_STATUS_TEXT[doc.status]}
    </text>
  )
}

/**
 * «Un ejemplo, paso a paso»: dibujo del TUPA, la 530 y la 535 con un control deslizante, un botón
 * por paso y Reproducir/Pausar. Se reproduce sola una vez al entrar en pantalla y queda en el
 * último paso; con movimiento reducido no se reproduce y muestra directo el paso final.
 */
export function ValidityTimeline() {
  const id = useId()
  const reduce = useReducedMotion()
  const [state, dispatch] = useReducer(timelineReducer, undefined, () =>
    initialTimeline(motionAllowed()),
  )
  const { ref, inView } = useInViewport<HTMLElement>({ once: true, amount: 0.4 })
  const { step, playing, settled } = state
  const scene = timelineScene(step)
  const current = TIMELINE_STEPS[step] ?? TIMELINE_STEPS[LAST_STEP]

  // Reproducción automática: una sola vez, poco después de que el ejemplo se ve.
  useEffect(() => {
    if (!inView || settled) return
    const timer = window.setTimeout(() => {
      dispatch({ type: 'autoplay' })
    }, AUTOPLAY_DELAY)
    return () => {
      window.clearTimeout(timer)
    }
  }, [inView, settled])

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      dispatch({ type: 'tick' })
    }, PLAY_INTERVAL)
    return () => {
      window.clearInterval(timer)
    }
  }, [playing])

  const { o530, o535 } = scene.docs
  return (
    <figure ref={ref} className="vt border-line bg-surface rounded-panel mt-5 border p-5">
      <figcaption>
        <h2 className="text-lg font-semibold tracking-tight">Un ejemplo, paso a paso</h2>
        <p className="text-ink-muted text-sm">
          Mueve el control o usa las flechas del teclado para ver cómo cambia el estado de cada
          norma.
        </p>
      </figcaption>
      <svg
        viewBox="0 0 640 150"
        role="img"
        aria-label={sceneDescription(step)}
        className="line-art vt-art"
        style={{ '--vt-p': String(1 - scene.progress) } as CSSProperties}
      >
        <path className="t" d="M30 112 H610" />
        <path className="vt-progress" d="M30 112 H610" pathLength={1} />
        <path className="t" d="M120 106 V118 M330 106 V118 M540 106 V118" />
        <g className="vt-years" fill="var(--ink-muted)">
          <text x="120" y="136" textAnchor="middle">
            2024
          </text>
          <text x="330" y="136" textAnchor="middle">
            abril 2026
          </text>
          <text x="540" y="136" textAnchor="middle">
            julio 2026
          </text>
        </g>
        <g className="vt-doc" data-on="">
          <path className="t f" d="M96 38 H138 L146 46 V96 H96 Z" />
          <text x="121" y="74" textAnchor="middle" fill="currentColor">
            TUPA
          </text>
        </g>
        <path className="t suave vt-link" data-on={scene.link || undefined} d="M150 68 H296" />
        <g
          className="vt-doc"
          data-on={o530.visible || undefined}
          data-struck={o530.struck || undefined}
        >
          <path className="t f" d="M306 38 H348 L356 46 V96 H306 Z" />
          <text x="331" y="74" textAnchor="middle" fill="currentColor">
            530
          </text>
        </g>
        <path
          className="vt-strike"
          data-on={o530.struck || undefined}
          d="M300 44 L362 92"
          pathLength={1}
        />
        <g className="vt-doc" data-on={o535.visible || undefined}>
          <path className="d f" d="M516 38 H558 L566 46 V96 H516 Z" />
          <text x="541" y="74" textAnchor="middle" fill="var(--brand-glow)">
            535
          </text>
        </g>
        <path
          className="d vt-arrow"
          data-on={scene.arrow || undefined}
          d="M512 64 C470 46 410 46 362 64 M370 56 L362 64 L373 67"
          pathLength={1}
        />
        <text
          className="vt-arrow-text"
          data-on={scene.arrowText || undefined}
          x="437"
          y="34"
          textAnchor="middle"
          fill="var(--brand-glow)"
        >
          deja sin efecto (por verificar)
        </text>
        <g className="vt-statuses">
          <DocStatus x={121} doc={scene.docs.tupa} />
          <DocStatus x={331} doc={o530} />
          <DocStatus x={541} doc={o535} />
        </g>
      </svg>
      <div className="vt-controls">
        <label className="sr-only" htmlFor={`${id}-range`}>
          Momento de la línea de tiempo
        </label>
        <input
          id={`${id}-range`}
          type="range"
          min={0}
          max={LAST_STEP}
          step={1}
          value={step}
          aria-valuetext={current?.valueText}
          onChange={(event) => {
            dispatch({ type: 'select', step: Number(event.target.value) })
          }}
          className="vt-range"
        />
        <button
          type="button"
          className="vt-play"
          onClick={() => {
            dispatch({ type: 'toggle' })
          }}
        >
          {playing ? (
            <Pause size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Play size={16} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{playing ? 'Pausar' : 'Reproducir'}</span>
        </button>
      </div>
      <div className="vt-steps" role="group" aria-label="Ir a un momento">
        {TIMELINE_STEPS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            className="vt-step"
            aria-pressed={index === step}
            onClick={() => {
              dispatch({ type: 'select', step: index })
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="vt-legend" aria-live="polite">
        <m.span
          key={step}
          className="block"
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <b className="text-ink font-semibold">{current?.lead}</b>
          {current?.text}
        </m.span>
      </p>
    </figure>
  )
}
