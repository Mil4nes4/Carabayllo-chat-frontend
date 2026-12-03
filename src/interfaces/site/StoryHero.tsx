import { ArrowRight, ChevronDown } from 'lucide-react'
import { Fragment, useRef, type CSSProperties } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { useIntroDone } from '@/interfaces/motion/curtain-store'
import { Link } from '@/interfaces/routing/Link'

import { HeroCarousel } from './HeroCarousel'
import { HeroCursor } from './HeroCursor'
import { STORY_PHOTOS } from './hero-photos'
import { CONTAINER } from './SiteLayout'

const TITLE = ['Tus', 'trámites,'] as const
const TITLE_HIGHLIGHT = ['claros'] as const
const TITLE_END = ['antes', 'de', 'salir', 'de', 'casa'] as const

// Cada palabra del título sube dentro de su propia máscara, una tras otra.
function Word({ index, children }: { index: number; children: string }) {
  return (
    <span className="hero-word" aria-hidden="true">
      <span style={{ '--k': index } as CSSProperties}>{children}</span>
    </span>
  )
}

/** Silueta de cerros: borde inferior de la cortina que se levanta al entrar. */
export function PeaksEdge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path d="M0 0H1440V50L1290 92 1150 40 1030 72 900 16 760 100 640 46 500 80 380 30 240 96 120 60 0 110Z" />
    </svg>
  )
}

/**
 * Portada «Del cerro al río»: las fotos del distrito pasan a pantalla completa (en cuña, como el
 * carrusel de siempre) y, al entrar, una cortina oscura con borde de cerros se levanta y deja ver
 * la foto; luego sube el título palabra por palabra. No hay campo para escribir: la flecha lleva a
 * la pantalla inicial del asistente.
 */
export function StoryHero() {
  // Bajo la presentación de entrada no se ve nada: la portada entra cuando el telón se retira.
  const enter = useIntroDone()
  const words = [...TITLE, ...TITLE_HIGHLIGHT, ...TITLE_END]
  const section = useRef<HTMLElement>(null)

  return (
    <section
      ref={section}
      aria-labelledby="portada-titulo"
      data-enter={enter || undefined}
      className="hero story-hero relative isolate flex overflow-hidden text-white"
    >
      <HeroCarousel full photos={STORY_PHOTOS} />
      <div className="story-mask" aria-hidden="true">
        <div />
        <PeaksEdge />
      </div>
      <div className={cx(CONTAINER, 'hero-inner story-hero-inner relative z-10')}>
        <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.1em] text-white/75 uppercase">
          <span aria-hidden="true" className="h-0.5 w-5 bg-[#f2c46d]" />
          Asistente de trámites · Carabayllo
        </p>
        <h1 id="portada-titulo" aria-label={words.join(' ')} className="story-title">
          {TITLE.map((word, index) => (
            <Fragment key={word}>
              <Word index={index}>{word}</Word>{' '}
            </Fragment>
          ))}
          <span className="text-[#f2c46d]">
            <Word index={TITLE.length}>{TITLE_HIGHLIGHT[0]}</Word>
          </span>{' '}
          {TITLE_END.map((word, index) => (
            <Fragment key={`${word}-${String(index)}`}>
              <Word index={TITLE.length + 1 + index}>{word}</Word>
              {index < TITLE_END.length - 1 && ' '}
            </Fragment>
          ))}
        </h1>
        <div className="story-hero-foot">
          <p className="story-lead">
            Costos, plazos y requisitos de los trámites de la Municipalidad, con la norma de donde
            sale cada dato. ¿Tienes una duda? La flecha te lleva al asistente.
          </p>
          <Link
            to={{ name: 'chat', start: true }}
            className="story-arrow"
            aria-label="Ir al asistente para hacer tu pregunta"
            title="Ir al asistente"
          >
            <ArrowRight size={30} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {/* Decorativo: avisa que la portada sigue hacia abajo (la página se recorre igual sin él). */}
      <span className="story-scroll" aria-hidden="true">
        <span className="story-scroll-icon">
          <ChevronDown size={18} strokeWidth={1.5} />
        </span>
        <span className="story-scroll-text">Desliza para ver más</span>
      </span>
      <HeroCursor area={section} />
    </section>
  )
}
