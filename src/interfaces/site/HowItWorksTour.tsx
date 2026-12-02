import { ArrowRight } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { markStrokeProgress } from '@/interfaces/illustrations/stroke-progress'
import { Townscape } from '@/interfaces/illustrations/Townscape'
import { Link } from '@/interfaces/routing/Link'

import { CONTAINER } from './SiteLayout'
import { ART_WIDTH, cameraFrames } from './tour-camera'

const STEPS = [
  ['Pregunta con tus palabras', 'Desde tu casa, como se lo preguntarías a un orientador.'],
  ['Revisa las fuentes', 'Cada respuesta indica la norma, la página y su vigencia.'],
  ['Presenta en la Municipalidad', 'En el Palacio, el Estadio o la mesa de partes virtual.'],
] as const

/**
 * «Cómo funciona»: sección alta con una vista fija. Al bajar, una cámara recorre el paisaje de
 * línea, los trazos se dibujan, un punto ámbar sigue la ruta de una casa al Palacio y se resalta
 * el paso que corresponde. Sin animaciones ligadas al scroll (o con movimiento reducido) queda
 * como un bloque estático con el paisaje completo.
 */
export function HowItWorksTour() {
  const view = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = view.current
    const art = box?.querySelector('svg')
    if (!box || !art) return
    markStrokeProgress(art, ART_WIDTH, '.la-river, .la-mototaxi')

    function frame() {
      if (!box || !art || !box.clientWidth || !box.clientHeight) return
      const c = cameraFrames(box.clientWidth, box.clientHeight)
      art.style.setProperty('--s0', c.scale.toFixed(3))
      art.style.setProperty('--tx1', `${c.right.toFixed(1)}px`)
      art.style.setProperty('--tx2', `${c.townHall.toFixed(1)}px`)
      art.style.setProperty('--tx3', `${c.whole.toFixed(1)}px`)
    }
    frame()
    window.addEventListener('resize', frame)
    return () => {
      window.removeEventListener('resize', frame)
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
          <Townscape draw={false} detailed className="tour-art">
            <path className="tour-route" pathLength={1} d="M40 166 V176 H370 V166" />
            <g className="tour-marker">
              <circle r={4.5} />
            </g>
          </Townscape>
        </div>
        <div className={cx(CONTAINER, 'tour-foot')}>
          <span>Carabayllo, del cerro al río Chillón. Ilustración de línea.</span>
          <Link
            to={{ name: 'how-to' }}
            className="text-brand hover:text-brand-hover group flex items-center gap-1.5 font-medium"
          >
            Ver la guía completa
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
