import { useEffect, useRef, type RefObject } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { prefersReducedMotion, supportsScrollTimelines } from '@/interfaces/motion/environment'

import { Photo } from './Photo'
import { CONTAINER } from './SiteLayout'

const PHOTOS = [
  {
    src: '/fotos/lomas-de-zapallal.jpg',
    position: 'center 40%',
    credit: 'Lomas de Zapallal · Panaka Rimaq Mayu · CC BY-SA 4.0',
  },
  {
    src: '/fotos/huaca-con-con.jpg',
    position: 'center 45%',
    credit: 'Huaca Con Con · Emerson Quiroz · CC BY-SA 4.0',
  },
  {
    src: '/fotos/valle-del-chillon.jpg',
    position: 'center 50%',
    credit: 'Río Chillón · Ministerio de Defensa del Perú · CC BY 2.0',
  },
] as const

const CHAPTERS = [
  {
    title: 'Pregunta como hablas',
    text: 'No necesitas saber el nombre oficial del trámite. Escribe «quiero poner una bodega» o «cómo saco el número de mi casa».',
  },
  {
    title: 'La respuesta sale de la norma',
    text: 'El asistente busca en el TUPA 2024 y en las ordenanzas posteriores. Cada dato lleva la página de donde lo tomó.',
  },
  {
    title: 'Llegas con todo a la sede',
    text: 'Marca los requisitos que ya tienes y lleva la lista. Así evitas volver por un papel que faltó.',
  },
] as const

const CHECKLIST = [
  ['Solicitud con carácter de declaración jurada', true],
  ['Declaración jurada de condiciones de seguridad', true],
  ['Pago del derecho de trámite', true],
  ['Poder del representante, si corresponde', false],
] as const

/**
 * Respaldo sin animaciones ligadas al scroll (o con movimiento reducido): el capítulo visible se
 * marca en `data-chapter` según cuánto se bajó, y el CSS cambia de foto y de texto.
 */
function useChapterFallback(section: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = section.current
    const stage = element?.querySelector<HTMLElement>('.story-stage')
    if (!element || !stage) return
    if (supportsScrollTimelines() && !prefersReducedMotion()) return
    let frame = 0
    function update() {
      frame = 0
      if (!element || !stage) return
      const r = element.getBoundingClientRect()
      const travel = Math.max(1, r.height - stage.offsetHeight)
      const progress = -r.top / travel
      stage.dataset.chapter = progress < 0.33 ? '1' : progress < 0.66 ? '2' : '3'
    }
    function schedule() {
      frame ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [section])
}

/**
 * «Del cerro al río»: sección alta con una vista fija. Al bajar, cada foto sube sobre la anterior
 * con un borde de cerros, la línea de la izquierda marca el avance (paso 1 a 3) y a la derecha
 * cambia la muestra: la pregunta, la respuesta con su fuente y la lista para llevar.
 */
export function StoryChapters() {
  const section = useRef<HTMLElement>(null)
  useChapterFallback(section)

  return (
    <section ref={section} className="story" aria-labelledby="story-titulo">
      <h2 id="story-titulo" className="sr-only">
        Cómo te ayuda el asistente, en tres pasos
      </h2>
      <div className="story-stage" data-chapter="1">
        <div className="story-photos" aria-hidden="true">
          {PHOTOS.map((photo) => (
            <div key={photo.src} className="story-photo">
              <Photo
                src={photo.src}
                sizes="100vw"
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
                style={{ objectPosition: photo.position }}
              />
              {/* Cada foto lleva su crédito: la siguiente, al subir, tapa también el anterior. */}
              <span className="story-credit">{photo.credit}</span>
            </div>
          ))}
        </div>
        <div className="story-river" aria-hidden="true">
          <b />
          <i />
          <i />
          <i />
        </div>
        <div className="story-texts">
          <div className={cx(CONTAINER, 'story-texts-box')}>
            {CHAPTERS.map((chapter, index) => (
              <div key={chapter.title} className="story-chapter">
                <span className="story-step">Paso {index + 1} de 3</span>
                <h3>{chapter.title}</h3>
                <p>{chapter.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="story-samples" aria-hidden="true">
          <div className="story-card">
            <small>Tu pregunta</small>
            <div className="story-bubble">¿Qué necesito para abrir una bodega en mi casa?</div>
          </div>
          <div className="story-card">
            <small>Respuesta</small>
            La licencia para riesgo bajo indica su <mark>costo</mark> y su{' '}
            <mark>plazo en días hábiles</mark>, con la página del TUPA de donde sale.
            <span className="story-chip">1 · TUPA 2024</span>
          </div>
          <div className="story-card">
            <small>Lista para llevar · 3 de 4 listos</small>
            {CHECKLIST.map(([label, done]) => (
              <div key={label} className="story-check" data-done={done || undefined}>
                <i />
                {label}
              </div>
            ))}
          </div>
        </div>
        <p className="sr-only">{PHOTOS.map((photo) => photo.credit).join('. ')}</p>
      </div>
    </section>
  )
}
