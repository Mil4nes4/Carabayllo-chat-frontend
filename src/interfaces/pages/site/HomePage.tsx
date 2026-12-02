import { ArrowRight, ChevronRight, CircleHelp, FileText, List, ShieldCheck } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'

import { pickProcedures, summarizeTopics } from '@/application/browse-procedures'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { useDemoRun } from '@/interfaces/hooks/useDemoRun'
import { HousesBand } from '@/interfaces/illustrations/HousesBand'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { formatFee, formatTerm } from '@/interfaces/procedures/format'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { ChangeDemo, SearchDemo, SourceDemo } from '@/interfaces/site/HighlightDemos'
import { LitParagraph } from '@/interfaces/site/LitParagraph'
import { OfficeClock, OfficeNextChange } from '@/interfaces/site/OfficeClock'
import { OpenStatus } from '@/interfaces/site/OpenStatus'
import { Photo } from '@/interfaces/site/Photo'
import { CONTAINER, SectionHeading, SiteLayout } from '@/interfaces/site/SiteLayout'
import { StoryChapters } from '@/interfaces/site/StoryChapters'
import { StoryHero } from '@/interfaces/site/StoryHero'
import { TONE_SCOPE, TONE_SOFT, type Tone } from '@/interfaces/site/tones'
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

const GALLERY = [
  {
    src: '/fotos/municipalidad.jpg',
    title: 'Municipalidad',
    credit: 'Percy Patrick Yamo Cruz · CC BY-SA 4.0',
    alt: 'Edificio de la Municipalidad de Carabayllo frente a la plaza',
  },
  {
    src: '/fotos/paseo-de-la-plaza.jpg',
    title: 'Paseo de la Plaza',
    credit: 'Percy Patrick Yamo Cruz · CC BY-SA 4.0',
    alt: 'Paseo de la Plaza de Armas de Carabayllo',
  },
  {
    src: '/fotos/casa-hacienda-punchauca.jpg',
    title: 'Casa hacienda Punchauca',
    credit: 'Yhhue91 · CC BY-SA 4.0',
    alt: 'Casa hacienda Punchauca',
  },
  {
    src: '/fotos/muralla-tungasuca.jpg',
    title: 'Muralla de Tungasuca',
    credit: 'Edin Romero · CC BY-SA 4.0',
    alt: 'Muralla de Tungasuca',
  },
  {
    src: '/fotos/capilla-hacienda-caballero.jpg',
    title: 'Capilla de la hacienda Caballero',
    credit: 'Jasdrade · CC BY-SA 4.0',
    alt: 'Fachada de adobe de la capilla de la hacienda Caballero, con su campanario',
  },
  {
    src: '/fotos/fundo-el-fortin.jpg',
    title: 'Fundo El Fortín',
    credit: 'Jonathan Marco Corredor Obispo · CC BY-SA 4.0',
    alt: 'Torreón y muros de la casa hacienda del fundo El Fortín',
  },
] as const

function Highlight({
  icon,
  tone,
  title,
  demo,
  children,
}: {
  icon: ReactNode
  tone: Tone
  title: ReactNode
  demo: (run: number) => ReactNode
  children: ReactNode
}) {
  // La demostración se reproduce al entrar en pantalla y otra vez al pasar el mouse o enfocar.
  const { ref, run, replay } = useDemoRun<HTMLDivElement>()
  return (
    <div
      ref={ref}
      className={cx('highlight', TONE_SCOPE[tone])}
      onPointerEnter={replay}
      onFocus={replay}
    >
      <div className="flex items-start gap-3.5">
        <span
          className={cx(
            TONE_SOFT[tone],
            'grid size-9 shrink-0 place-items-center rounded-[0.5625rem]',
          )}
        >
          {icon}
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <div className="text-ink-muted mt-0.5 text-sm leading-relaxed">{children}</div>
        </div>
      </div>
      <div key={run} className="highlight-demo" data-run={run} aria-hidden="true">
        {demo(run)}
      </div>
    </div>
  )
}

function Highlights({ total }: { total: number | undefined }) {
  return (
    <section aria-label="Qué ofrece el asistente" className="bg-surface border-line border-b">
      <div
        className={cx(
          CONTAINER,
          'md:divide-line grid gap-7 py-7 md:grid-cols-3 md:gap-0 md:divide-x md:*:px-7 md:*:first:pl-0 md:*:last:pr-0',
        )}
      >
        <Highlight
          icon={<FileText size={18} strokeWidth={1.8} aria-hidden="true" />}
          tone="sky"
          title="Respuestas con fuente"
          demo={() => <SourceDemo />}
        >
          Cada dato indica la norma y la página de donde sale.
          <Link
            to={{ name: 'sources' }}
            className="text-brand hover:text-brand-hover mt-1 flex items-center gap-1.5 font-medium pointer-coarse:min-h-11"
          >
            Ver las fuentes oficiales <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </Highlight>
        <Highlight
          icon={<ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />}
          tone="clay"
          title="Avisa los cambios"
          demo={() => <ChangeDemo />}
        >
          Te indica si una norma fue modificada o ya no está vigente.
        </Highlight>
        <Highlight
          icon={<List size={18} strokeWidth={1.8} aria-hidden="true" />}
          tone="bloom"
          // El número animado va en la demostración (oculta a los lectores): aquí se lee una vez.
          title={
            total === undefined
              ? 'Trámites del TUPA 2024'
              : `${String(total)} trámites del TUPA 2024`
          }
          demo={(run) => (total === undefined ? null : <SearchDemo total={total} run={run > 0} />)}
        >
          ¿Prefieres buscar tú? Revisa costos, plazos y requisitos.
          <Link
            to={{ name: 'catalog' }}
            className="text-brand hover:text-brand-hover mt-1 flex items-center gap-1.5 font-medium pointer-coarse:min-h-11"
          >
            Explorar el catálogo <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </Highlight>
      </div>
    </section>
  )
}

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

function InfoCard({
  to,
  icon,
  tone,
  title,
  extra,
  children,
}: {
  to: Parameters<typeof Link>[0]['to']
  icon: ReactNode
  tone: Tone
  title: string
  extra?: ReactNode
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      className="reveal border-line bg-surface rounded-panel hover:border-line-strong block h-full p-5 transition-colors"
    >
      <span
        className={cx(TONE_SOFT[tone], 'mb-4 grid size-9 place-items-center rounded-[0.5625rem]')}
      >
        {icon}
      </span>
      <span className="flex flex-wrap items-center gap-2 font-semibold">
        {title}
        {extra}
      </span>
      <span className="text-ink-muted mt-1 block text-sm leading-relaxed">{children}</span>
    </Link>
  )
}

// La banda de casitas se dibuja trazo a trazo, de izquierda a derecha, cuando entra en pantalla.
function ScrollHousesBand() {
  return (
    <div className="houses-scroll">
      <div className="houses-frame mx-auto mt-12 max-w-3xl">
        <HousesBand sweep={1.6} className="text-ink-muted block h-auto w-full" />
      </div>
    </div>
  )
}

/** Enlace grande al final de la portada: su barra se llena al acercarse. */
function KeepExploring({ total }: { total: number | undefined }) {
  return (
    <Link to={{ name: 'catalog' }} data-vt-expand="expand" className="next-link group">
      <span className="eyebrow">Sigue explorando</span>
      <span className="next-title">
        Catálogo de trámites <span aria-hidden="true">→</span>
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
      <Highlights total={total} />
      <div className={CONTAINER}>
        <ScrollHousesBand />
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
          <ul className="grid gap-4 md:grid-cols-3">
            <li>
              <InfoCard
                to={{ name: 'offices' }}
                icon={<OfficeClock className="office-clock-sm" />}
                tone="clay"
                title="Sedes y horarios"
                extra={<OpenStatus officeId="palacio" />}
              >
                <OfficeNextChange officeId="palacio" />
                Palacio Municipal y Estadio Ricardo Palma, mesa de partes virtual y central
                telefónica.
              </InfoCard>
            </li>
            <li>
              <InfoCard
                to={{ name: 'how-to' }}
                icon={<CircleHelp size={18} strokeWidth={1.8} aria-hidden="true" />}
                tone="sky"
                title="Cómo usar el asistente"
              >
                El recorrido «Cómo funciona», paso a paso, y lo que el asistente no hace.
              </InfoCard>
            </li>
            <li>
              <InfoCard
                to={{ name: 'validity' }}
                icon={<ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />}
                tone="bloom"
                title="Vigencia de las normas"
              >
                Qué significa que una norma esté vigente, desplazada o derogada.
              </InfoCard>
            </li>
          </ul>
        </section>

        <section aria-labelledby="conoce">
          <SectionHeading
            id="conoce"
            title="Conoce Carabayllo"
            lead="Lugares del distrito. Fotos de Wikimedia Commons con su autor y licencia."
          />
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {GALLERY.map((photo) => (
              <li key={photo.src}>
                <figure className="reveal-photo group border-line bg-surface rounded-panel overflow-hidden border">
                  <div className="aspect-[4/3] overflow-hidden">
                    <Photo
                      src={photo.src}
                      sizes="(min-width: 1024px) 33vw, 50vw"
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="px-3.5 pt-3 pb-3.5">
                    <span className="block text-sm font-medium">{photo.title}</span>
                    <span className="text-ink-muted mt-0.5 block text-xs">{photo.credit}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        <KeepExploring total={total} />
      </div>
    </SiteLayout>
  )
}
