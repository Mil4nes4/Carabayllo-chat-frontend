import { ArrowRight, ChevronRight } from 'lucide-react'
import type { CSSProperties } from 'react'

import { pickProcedures, summarizeTopics } from '@/application/browse-procedures'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { formatFee, formatTerm } from '@/interfaces/procedures/format'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { BeforeYouGo } from '@/interfaces/site/BeforeYouGo'
import { HomeGallery } from '@/interfaces/site/HomeGallery'
import { useArrowPull } from '@/interfaces/site/keep-exploring'
import { LitParagraph } from '@/interfaces/site/LitParagraph'
import { CONTAINER, SectionHeading, SiteLayout } from '@/interfaces/site/SiteLayout'
import { StoryChapters } from '@/interfaces/site/StoryChapters'
import { StoryHero } from '@/interfaces/site/StoryHero'
import { topicLook } from '@/interfaces/site/topic-look'
import { TopicMarquee } from '@/interfaces/site/TopicMarquee'

const POPULAR_SEARCHES = [
  'licencia provisional de funcionamiento para bodegas',
  'matrimonio civil',
  'certificado de numeracion',
  'licencia de funcionamiento',
  'inspeccion tecnica',
  'constancia de no adeudo',
  'visacion de planos',
]

function Topics() {
  const { state, retry } = useProcedures()

  if (state.status === 'error') {
    return (
      <p role="alert" className={cx(CONTAINER, 'text-ink-muted')}>
        No se pudieron cargar los trámites.{' '}
        <button type="button" onClick={retry} className="text-brand underline underline-offset-4">
          Reintentar
        </button>
      </p>
    )
  }
  if (state.status === 'loading') {
    return (
      <div
        role="status"
        aria-label="Cargando temas"
        className={cx(CONTAINER, 'flex gap-4 overflow-hidden')}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-[21rem] w-[17rem] shrink-0 rounded-[1.125rem]" />
        ))}
      </div>
    )
  }
  return <TopicMarquee topics={summarizeTopics(state.procedures)} />
}

/**
 * Ranking de los trámites más consultados: numeral grande, el dibujo de línea de su tema (se traza
 * al entrar en pantalla), el tema con su color y el costo y el plazo a la vista.
 */
function Popular() {
  const { state } = useProcedures()
  if (state.status !== 'ready') return null
  const popular = pickProcedures(state.procedures, POPULAR_SEARCHES).slice(0, 6)
  return (
    <ol aria-label="Trámites más consultados" className="popular-rank">
      {popular.map((procedure, index) => (
        <li
          key={procedure.code}
          className="popular-item reveal-line"
          style={{ '--c': topicLook(procedure.topic).color } as CSSProperties}
        >
          <Link
            to={{ name: 'procedure', code: procedure.code }}
            data-vt-expand="dossier"
            // Si el nombre se corta con «…», el texto completo queda en el globo del navegador (el
            // nombre accesible ya es el texto entero: el corte es solo visual).
            title={procedure.name}
            className="popular-link group"
          >
            <span className="popular-num" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <TopicIllustration topic={procedure.topic} draw className="popular-art" />
            <span className="min-w-0">
              <span className="popular-topic">{procedure.topic}</span>
              <span data-vt-share="tram-titulo" className="popular-name">
                {procedure.name}
              </span>
              <span className="popular-meta">
                <span>
                  Costo <b>{formatFee(procedure)}</b>
                </span>
                <span>
                  Plazo <b>{formatTerm(procedure)}</b>
                </span>
              </span>
            </span>
            <ChevronRight size={18} aria-hidden="true" className="popular-chevron" />
          </Link>
        </li>
      ))}
    </ol>
  )
}

/**
 * Enlace grande al final de la portada: el texto se aclara y su barra se llena al acercarse; con
 * el mouse encima se pone verde, la flecha se corre hacia el cursor y aparece «Clic para ir al catálogo».
 */
function KeepExploring({ total }: { total: number | undefined }) {
  const pull = useArrowPull()
  return (
    <Link
      ref={pull}
      to={{ name: 'catalog' }}
      data-vt-expand="expand"
      data-cursor="Clic para ir al catálogo"
      data-cursor-icon="list"
      className="next-link group"
    >
      <span className="eyebrow">Sigue explorando</span>
      <span className="next-title">
        Catálogo de trámites{' '}
        <span className="next-arrow" aria-hidden="true">
          →
        </span>
      </span>
      <span className="next-sub">
        Costos, plazos y requisitos de {total === undefined ? 'los' : `los ${String(total)}`}{' '}
        procedimientos, ordenados por tema.
      </span>
      <span className="next-bar" aria-hidden="true">
        <span />
      </span>
    </Link>
  )
}

export function HomePage() {
  const { state } = useProcedures()
  const total = state.status === 'ready' ? state.procedures.length : undefined
  const lead = total === undefined ? 'Los' : `Los ${String(total)}`

  return (
    <SiteLayout current="home">
      <StoryHero />
      <StoryChapters />
      <div className={CONTAINER}>
        <LitParagraph
          text={`${lead} trámites del TUPA 2024 de Carabayllo, con su costo, su plazo, sus requisitos y la página exacta de donde sale cada dato.`}
        >
          Si una ordenanza posterior cambia un trámite, lo marcamos.{' '}
          <Link
            to={{ name: 'sources' }}
            className="text-brand hover:text-brand-hover font-medium underline-offset-4 hover:underline"
          >
            Ver qué normas se usan
          </Link>
        </LitParagraph>
      </div>

      <section aria-labelledby="temas">
        <div className={CONTAINER}>
          <SectionHeading
            id="temas"
            title="O explora los trámites por tema"
            lead="Cada tema con su color. Toca uno para ver sus trámites con costos y plazos."
            action={
              <Link
                to={{ name: 'catalog' }}
                className="text-brand hover:text-brand-hover flex shrink-0 items-center gap-1.5 font-medium pointer-coarse:min-h-11"
              >
                Ver todos los trámites <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
        </div>
        <Topics />
      </section>

      <div className={CONTAINER}>
        <section aria-labelledby="populares">
          <SectionHeading
            id="populares"
            title="Lo que más se consulta"
            lead="Los trámites que la gente busca con más frecuencia."
          />
          <Popular />
        </section>

        <section aria-labelledby="antes-de-ir">
          <SectionHeading
            id="antes-de-ir"
            title="Antes de ir a la Municipalidad"
            lead="Dónde atienden, cómo aprovechar el asistente y cómo leer la vigencia de una norma."
          />
          <BeforeYouGo />
        </section>

        <section aria-labelledby="conoce">
          <SectionHeading
            id="conoce"
            title="Conoce Carabayllo"
            lead="Lugares del distrito. Fotos de Wikimedia Commons con su autor y licencia."
          />
          <HomeGallery />
        </section>

        <KeepExploring total={total} />
      </div>
    </SiteLayout>
  )
}
