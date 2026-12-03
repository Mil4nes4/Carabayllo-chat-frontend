import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'

import type { TopicSummary } from '@/application/browse-procedures'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { motionAllowed } from '@/interfaces/motion/environment'
import { Link } from '@/interfaces/routing/Link'

import { Photo } from './Photo'
import { CONTAINER } from './SiteLayout'
import { topicLook } from './topic-look'

/** Segundos que tarda cada tarjeta en pasar: el carril avanza unos 35 px por segundo. */
const SECONDS_PER_CARD = 9
/** Tras arrastrar o usar las flechas, el carril vuelve a avanzar solo después de esta pausa. */
const RESUME_AFTER_MS = 6000
/** Píxeles que hay que mover el mouse para que cuente como arrastre (y no como clic). */
const DRAG_THRESHOLD = 6

function TopicTile({ topic }: { topic: TopicSummary }) {
  const look = topicLook(topic.name)
  return (
    <Link
      to={{ name: 'catalog', topic: topic.name }}
      data-vt-expand="expand"
      className="topic-card topic-tile"
      style={{ '--c': look.color } as CSSProperties}
      draggable={false}
    >
      <Photo
        src={look.photo}
        sizes="20rem"
        loading="lazy"
        decoding="async"
        draggable={false}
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

/** Ancho de una copia de las tarjetas: al pasarlo, el carril vuelve al principio sin corte. */
function loopWidth(rail: HTMLElement): number {
  const [first, second] = rail.children
  if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return 0
  return second.offsetLeft - first.offsetLeft
}

/** Posiciones de desplazamiento en que cada tarjeta (de las dos copias) queda al comienzo. */
function cardStops(rail: HTMLElement): number[] {
  const cards = [...rail.querySelectorAll<HTMLElement>('.marquee-set > li')]
  const first = cards[0]?.offsetLeft ?? 0
  return cards.map((card) => card.offsetLeft - first)
}

/**
 * Temas como tarjetas con foto teñida que se desplazan solas, despacio, en horizontal.
 * - Se detienen al pasar el cursor. Se pueden arrastrar con el mouse o deslizar con el dedo, y
 *   las flechas «‹ ›» avanzan o retroceden una tarjeta. Mientras se arrastra o se usan las
 *   flechas el avance solo queda en pausa, y se reanuda unos segundos después.
 * - El botón de pausa lo detiene del todo (hasta que se vuelva a pulsar); al llegar con el
 *   teclado también se detiene.
 * - Con movimiento reducido quedan quietas desde el principio (se arrastran y se usan las flechas
 *   igual, sin animación).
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
  // Pausa del botón (o del teclado): no se reanuda sola.
  const held = useRef(!motionAllowed())
  const resumeTimer = useRef<number | undefined>(undefined)
  const drag = useRef<{ x: number; left: number; id: number; moved: boolean } | undefined>(
    undefined,
  )
  const suppressClick = useRef(false)
  // Mientras las flechas desplazan el carril con suavidad, el salto del bucle espera a que acabe.
  const stepping = useRef<number | undefined>(undefined)
  const [dragging, setDragging] = useState(false)
  const duration = topics.length * SECONDS_PER_CARD

  function stop() {
    if (!moving || !rail.current) return
    stoppedAt.current = railOffset(rail.current)
    setMoving(false)
  }

  function resume() {
    window.clearTimeout(resumeTimer.current)
    held.current = false
    resumeFrom.current = viewport.current?.scrollLeft ?? 0
    setMoving(true)
  }

  /** Pausa mientras se interactúa; si nadie lo detuvo a propósito, se reanuda después. */
  function pauseForInteraction() {
    stop()
    window.clearTimeout(resumeTimer.current)
    if (held.current || !motionAllowed()) return
    resumeTimer.current = window.setTimeout(() => {
      const box = viewport.current
      const busy = box?.matches(':hover') === true || box?.querySelector(':focus-visible')
      if (!drag.current && !busy) resume()
      else pauseForInteraction()
    }, RESUME_AFTER_MS)
  }

  useEffect(
    () => () => {
      window.clearTimeout(resumeTimer.current)
      window.clearTimeout(stepping.current)
    },
    [],
  )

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
    const half = loopWidth(track)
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

  /** Con el carril quieto, al pasar el final de la primera copia vuelve al principio (y al revés). */
  function wrap() {
    const box = viewport.current
    const track = rail.current
    if (!box || !track) return
    const half = loopWidth(track)
    if (half <= 0 || stepping.current !== undefined) return
    if (box.scrollLeft >= half) box.scrollLeft -= half
    else if (box.scrollLeft <= 0 && drag.current) box.scrollLeft += half
  }

  function step(direction: 1 | -1) {
    const box = viewport.current
    const track = rail.current
    if (!box || !track) return
    // Primero se lee dónde estaba (con el carril animado, su desplazamiento) y luego se pausa.
    const from = moving ? railOffset(track) : box.scrollLeft
    pauseForInteraction()
    const half = loopWidth(track)
    const stops = cardStops(track)
    // Se hace en el siguiente cuadro, cuando el carril ya quedó quieto en `from`.
    requestAnimationFrame(() => {
      let start = from
      // En el extremo izquierdo se salta a la misma vista en la segunda copia (sin corte).
      if (direction === -1 && half > 0 && !stops.some((stop) => stop < start - 2)) start += half
      box.scrollLeft = start
      const target =
        direction === 1
          ? stops.find((stop) => stop > start + 2)
          : stops.findLast((stop) => stop < start - 2)
      if (target === undefined) return
      const smooth = motionAllowed()
      // El bucle no salta durante el desplazamiento suave (lo cortaría); salta al terminar.
      window.clearTimeout(stepping.current)
      if (smooth) {
        stepping.current = window.setTimeout(() => {
          stepping.current = undefined
          wrap()
        }, 700)
      }
      box.scrollTo({ left: target, behavior: smooth ? 'smooth' : 'auto' })
    })
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // En pantallas táctiles, el dedo desliza el carril (el navegador hace el scroll).
    if (event.pointerType === 'touch') {
      pauseForInteraction()
      return
    }
    if (event.button !== 0 || !rail.current || !viewport.current) return
    const left = moving ? railOffset(rail.current) : viewport.current.scrollLeft
    drag.current = { x: event.clientX, left, id: event.pointerId, moved: false }
    suppressClick.current = false
    pauseForInteraction()
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    const box = viewport.current
    if (!box || current?.id !== event.pointerId) return
    const dx = event.clientX - current.x
    if (!current.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return
      current.moved = true
      setDragging(true)
      box.setPointerCapture(event.pointerId)
    }
    event.preventDefault()
    box.scrollLeft = current.left - dx
    const before = box.scrollLeft
    wrap()
    // Si el bucle saltó, el punto de partida salta igual para que el arrastre no se corte.
    current.left += box.scrollLeft - before
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (current?.id !== event.pointerId) return
    drag.current = undefined
    if (current.moved) {
      suppressClick.current = true
      setDragging(false)
      if (viewport.current?.hasPointerCapture(event.pointerId)) {
        viewport.current.releasePointerCapture(event.pointerId)
      }
    }
    pauseForInteraction()
  }

  // Un arrastre no abre la tarjeta sobre la que se soltó.
  function handleClickCapture(event: MouseEvent) {
    if (!suppressClick.current) return
    suppressClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  function handleFocus(event: FocusEvent) {
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) return
    held.current = true
    window.clearTimeout(resumeTimer.current)
    stop()
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }

  const canMove = motionAllowed()

  return (
    <div
      className="marquee"
      data-moving={moving || undefined}
      data-dragging={dragging || undefined}
    >
      <div
        ref={viewport}
        className="marquee-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={handleClickCapture}
        onScroll={moving ? undefined : wrap}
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
      <div className={`${CONTAINER} marquee-controls`}>
        {canMove && (
          <button
            type="button"
            className="marquee-toggle"
            onClick={() => {
              if (moving) {
                held.current = true
                window.clearTimeout(resumeTimer.current)
                stop()
              } else resume()
            }}
          >
            {moving ? (
              <Pause size={14} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={14} fill="currentColor" aria-hidden="true" />
            )}
            {moving ? 'Pausar temas' : 'Reanudar temas'}
          </button>
        )}
        <div className="marquee-arrows">
          <button
            type="button"
            className="marquee-arrow"
            aria-label="Tema anterior"
            onClick={() => {
              step(-1)
            }}
          >
            <ChevronLeft size={22} strokeWidth={1.25} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="marquee-arrow"
            aria-label="Tema siguiente"
            onClick={() => {
              step(1)
            }}
          >
            <ChevronRight size={22} strokeWidth={1.25} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
