import { Pause, Play } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from 'react'

import type { TopicSummary } from '@/application/browse-procedures'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { motionAllowed } from '@/interfaces/motion/environment'
import { Link } from '@/interfaces/routing/Link'

import { Photo } from './Photo'
import { CONTAINER } from './SiteLayout'
import { topicLook } from './topic-look'

/** Segundos que tarda cada tarjeta en pasar: el carril avanza unos 45 px por segundo. */
const SECONDS_PER_CARD = 7

function TopicTile({ topic }: { topic: TopicSummary }) {
  const look = topicLook(topic.name)
  return (
    <Link
      to={{ name: 'catalog', topic: topic.name }}
      data-vt-expand="expand"
      className="topic-card topic-tile"
      style={{ '--c': look.color } as CSSProperties}
    >
      <Photo
        src={look.photo}
        sizes="20rem"
        loading="lazy"
        decoding="async"
        className="topic-tile-photo"
      />
      <TopicIllustration topic={topic.name} className="topic-tile-art" />
      <span className="topic-tile-count" aria-hidden="true">
        {topic.count}
      </span>
      <span className="topic-tile-text">
        <b>{topic.name}</b>
        <span>{look.blurb}</span>
        <span className="sr-only">
          {topic.count} {topic.count === 1 ? 'trámite' : 'trámites'}
        </span>
      </span>
    </Link>
  )
}

/** Desplazamiento actual del carril animado (en px, positivo hacia la izquierda). */
function railOffset(rail: HTMLElement): number {
  const { transform } = getComputedStyle(rail)
  if (!transform || transform === 'none' || typeof DOMMatrixReadOnly === 'undefined') return 0
  return -new DOMMatrixReadOnly(transform).m41
}

/**
 * Temas como tarjetas con foto teñida que se desplazan solas, despacio, en horizontal.
 * - Se detienen al pasar el cursor; al tocarlas, al llegar con el teclado o con el botón de pausa
 *   el carril queda quieto en el mismo lugar y se puede deslizar a mano.
 * - Con movimiento reducido quedan quietas desde el principio (y se deslizan a mano).
 * - La segunda copia de las tarjetas solo sirve para que el bucle no tenga corte: está oculta para
 *   los lectores de pantalla y fuera del orden del teclado.
 */
export function TopicMarquee({ topics }: { topics: readonly TopicSummary[] }) {
  const [moving, setMoving] = useState(motionAllowed)
  const viewport = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  // Posición en la que se detuvo, para dejar el carril exactamente donde estaba.
  const stoppedAt = useRef<number | undefined>(undefined)
  // Posición desde la que se reanuda: el bucle sigue desde donde se dejó.
  const resumeFrom = useRef(0)
  const duration = topics.length * SECONDS_PER_CARD

  function stop() {
    if (!moving || !rail.current) return
    stoppedAt.current = railOffset(rail.current)
    setMoving(false)
  }

  function resume() {
    resumeFrom.current = viewport.current?.scrollLeft ?? 0
    setMoving(true)
  }

  useLayoutEffect(() => {
    const box = viewport.current
    const track = rail.current
    if (!box || !track) return
    if (!moving) {
      if (stoppedAt.current !== undefined) box.scrollLeft = stoppedAt.current
      stoppedAt.current = undefined
      return
    }
    // Al reanudar, la animación arranca ya avanzada hasta la posición en que quedó el carril.
    const half = track.scrollWidth / 2
    const progress = half > 0 ? (resumeFrom.current % half) / half : 0
    track.style.animationDelay = `${(-progress * duration).toFixed(2)}s`
    box.scrollLeft = 0
  }, [moving, duration])

  // Fuera de la pantalla el carril se pausa (no gasta cuadros en algo que nadie ve).
  useEffect(() => {
    const box = viewport.current
    if (!box || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) box.toggleAttribute('data-off', !entry.isIntersecting)
    })
    observer.observe(box)
    return () => {
      observer.disconnect()
    }
  }, [])

  function handlePointerDown(event: PointerEvent) {
    // En pantallas táctiles, tocar detiene el carril y deja deslizarlo con el dedo.
    if (event.pointerType === 'touch') stop()
  }

  function handleFocus(event: FocusEvent) {
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) return
    stop()
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }

  const canMove = motionAllowed()

  return (
    <div className="marquee" data-moving={moving || undefined}>
      <div
        ref={viewport}
        className="marquee-viewport"
        onPointerDown={handlePointerDown}
        onFocus={handleFocus}
      >
        <div
          ref={rail}
          className="marquee-rail"
          style={{ '--marquee-time': `${String(duration)}s` } as CSSProperties}
        >
          <ul className="marquee-set" aria-label="Temas del TUPA">
            {topics.map((topic) => (
              <li key={topic.name}>
                <TopicTile topic={topic} />
              </li>
            ))}
          </ul>
          <ul className="marquee-set" aria-hidden="true" inert>
            {topics.map((topic) => (
              <li key={topic.name}>
                <TopicTile topic={topic} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {canMove && (
        <div className={CONTAINER}>
          <button
            type="button"
            className="marquee-toggle"
            onClick={() => {
              if (moving) stop()
              else resume()
            }}
          >
            {moving ? (
              <Pause size={14} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={14} fill="currentColor" aria-hidden="true" />
            )}
            {moving ? 'Pausar temas' : 'Reanudar temas'}
          </button>
        </div>
      )}
    </div>
  )
}
