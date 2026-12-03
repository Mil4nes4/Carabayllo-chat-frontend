import { ArrowRight } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { Townscape } from '@/interfaces/illustrations/Townscape'
import { Link } from '@/interfaces/routing/Link'

import { CONTAINER } from './SiteLayout'
import { cameraFrames } from './tour-camera'

// El paisaje se dibuja trazo a trazo, de izquierda a derecha, cuando el recorrido entra en
// pantalla (una sola vez, en este tiempo; no sigue al scroll).
const SWEEP = 2.6

const STEPS = [
  ['Pregunta con tus palabras', 'Desde tu casa, como se lo preguntarías a un orientador.'],
  ['Revisa las fuentes', 'Cada respuesta indica la norma, la página y su vigencia.'],
  ['Presenta en la Municipalidad', 'En el Palacio, el Estadio o la mesa de partes virtual.'],
] as const

/**
 * «Cómo funciona»: sección alta con una vista fija. Al bajar, una cámara recorre el paisaje de
 * línea, un punto ámbar sigue la ruta de una casa
 * al Palacio y se resalta el paso que corresponde. Sin animaciones ligadas al scroll (o con
 * movimiento reducido) queda como un bloque estático con el paisaje completo.
 *
 * Para que el scroll no obligue a repintar cientos de trazos en cada cuadro, el paisaje va en
 * capas apiladas dentro de la «cámara» (`.tour-cam`), que solo se mueve con `transform`: el
 * fondo con postes y cables (que se atenúa con `opacity` al alejarse), el paisaje, el detalle de
 * las casas, lo que
 * se mueve solo (sol, aves, humo, río) y, encima, el mototaxi con la ruta y su marcador. Los trazos
 * se dibujan solos al entrar en pantalla, de izquierda a derecha.
 */
export function HowItWorksTour() {
  const view = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = view.current
    const art = box?.querySelector<HTMLElement>('.tour-cam')
    if (!box || !art) return

    function frame() {
      if (!box || !art || !box.clientWidth || !box.clientHeight) return
      const c = cameraFrames(box.clientWidth, box.clientHeight)
      art.style.setProperty('--s0', c.scale.toFixed(3))
      art.style.setProperty('--tx1', `${c.right.toFixed(1)}px`)
      art.style.setProperty('--tx2', `${c.townHall.toFixed(1)}px`)
      art.style.setProperty('--tx3', `${c.whole.toFixed(1)}px`)
      art.style.setProperty('--s3', c.wholeScale.toFixed(3))
    }
    frame()
    // La vista cambia de tamaño al girar el equipo, al redimensionar la ventana y también con el
    // botón «AA» (la cabecera y los textos crecen): se observa la caja misma, no solo la ventana.
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', frame)
      return () => {
        window.removeEventListener('resize', frame)
      }
    }
    const observer = new ResizeObserver(frame)
    observer.observe(box)
    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <section className="tour" aria-labelledby="como-funciona">
      <div className="tour-sticky">
        <div className={cx(CONTAINER, 'tour-head')}>
          <div>
            <p className="eyebrow">Cómo funciona</p>
            <h2 id="como-funciona" className="tour-title">
              De tu casa a la mesa de partes, sin perderte
            </h2>
          </div>
          <ol className="tour-steps">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="tour-step">
                <b>
                  <span>{index + 1}</span>
                  {title}
                </b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="tour-progress" aria-hidden="true">
            <span />
          </div>
        </div>
        <div ref={view} className="tour-view">
          <div className="tour-cam">
            <Townscape sweep={SWEEP} detailed layer="backdrop" className="tour-art tour-detail" />
            <Townscape sweep={SWEEP} detailed layer="base" className="tour-art" />
            <div className="tour-river">
              <Townscape draw={false} layer="river" className="tour-art" />
            </div>
            {/* El detalle de las casas es primer plano: va sólido, como el mototaxi. */}
            <Townscape sweep={SWEEP} detailed layer="detail" className="tour-art" />
            <Townscape sweep={SWEEP} detailed layer="live" className="tour-art tour-live" />
            <Townscape sweep={SWEEP} detailed layer="front" className="tour-art tour-front">
              <path className="tour-route" pathLength={1} d="M40 166 V176 H370 V166" />
              <g className="tour-marker">
                <circle r={4.5} />
              </g>
            </Townscape>
          </div>
        </div>
        <div className={cx(CONTAINER, 'tour-foot')}>
          <span>Carabayllo, del cerro al río Chillón. Ilustración de línea.</span>
          <Link
            to={{ name: 'chat', start: true }}
            className="text-brand hover:text-brand-hover group flex items-center gap-1.5 font-medium pointer-coarse:min-h-11"
          >
            Hacer una pregunta
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  )
}
