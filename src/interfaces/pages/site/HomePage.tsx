import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  CircleHelp,
  FileText,
  List,
  MapPin,
  ShieldCheck,
} from 'lucide-react'
import {
  Fragment,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type SubmitEvent,
} from 'react'

import { pickProcedures, summarizeTopics } from '@/application/browse-procedures'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { useCountUp } from '@/interfaces/hooks/useCountUp'
import { HousesBand } from '@/interfaces/illustrations/HousesBand'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { useIntroDone } from '@/interfaces/motion/curtain-store'
import { formatFee } from '@/interfaces/procedures/format'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { navigate } from '@/interfaces/routing/routes'
import { HeroCarousel } from '@/interfaces/site/HeroCarousel'
import { HowItWorksTour } from '@/interfaces/site/HowItWorksTour'
import { OpenStatus } from '@/interfaces/site/OpenStatus'
import { Photo } from '@/interfaces/site/Photo'
import { TONE_SCOPE, TONE_SOFT, topicTone, type Tone } from '@/interfaces/site/tones'
import { CONTAINER, SectionHeading, SiteLayout } from '@/interfaces/site/SiteLayout'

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
] as const

const TITLE = ['Pregunta', 'lo', 'que', 'necesitas', 'sobre', 'tus'] as const
const TITLE_HIGHLIGHT = ['trámites', 'municipales'] as const

// Cada palabra del título sube dentro de su propia máscara, una tras otra.
function Word({ index, children }: { index: number; children: string }) {
  return (
    <span className="hero-word" aria-hidden="true">
      <span style={{ '--k': index } as CSSProperties}>{children}</span>
    </span>
  )
}

function Hero() {
  const [question, setQuestion] = useState('')
  const form = useRef<HTMLFormElement>(null)
  // Bajo la presentación de entrada no se ve nada: la portada entra cuando el telón se retira.
  const enter = useIntroDone()

  function ask() {
    const text = question.trim()
    if (text) navigate({ name: 'chat', question: text }, { origin: form.current, quote: text })
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    ask()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      ask()
    }
  }

  return (
    <section
      aria-labelledby="portada-titulo"
      data-enter={enter || undefined}
      className="hero relative flex min-h-[min(40rem,72svh)] items-center overflow-hidden text-white"
    >
      <HeroCarousel />
      <div className={cx(CONTAINER, 'hero-inner short:py-8 relative z-10 py-14 md:py-20')}>
        <div className="max-w-2xl">
          <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.1em] text-white/70 uppercase">
            <span aria-hidden="true" className="h-0.5 w-5 bg-[#f2c46d]" />
            Asistente de trámites · Carabayllo
          </p>
          <h1
            id="portada-titulo"
            aria-label={[...TITLE, ...TITLE_HIGHLIGHT].join(' ')}
            className="hero-title mt-4 max-w-[40rem] font-semibold tracking-[-0.03em] text-balance"
          >
            {TITLE.map((word, index) => (
              <Fragment key={word}>
                <Word index={index}>{word}</Word>{' '}
              </Fragment>
            ))}
            <span className="whitespace-nowrap text-[#f2c46d] max-sm:whitespace-normal">
              {TITLE_HIGHLIGHT.map((word, index) => (
                <Fragment key={word}>
                  {index > 0 && ' '}
                  <Word index={TITLE.length + index}>{word}</Word>
                </Fragment>
              ))}
            </span>
          </h1>
          <p className="short:mt-3 mt-5 max-w-[36rem] text-lg leading-relaxed text-pretty text-white/80">
            Escríbelo con tus propias palabras. El asistente te responde con costos, plazos y
            requisitos, y te indica de qué documento oficial sale cada dato.
          </p>
          <form
            ref={form}
            onSubmit={handleSubmit}
            className="short:mt-5 mt-8 flex max-w-xl items-end gap-2.5 rounded-[0.875rem] border border-white/20 bg-[#061014]/55 py-2.5 pr-2.5 pl-4 shadow-[0_12px_32px_rgb(0_0_0/0.22)] backdrop-blur-sm focus-within:border-white/55 focus-within:shadow-[0_0_0_3px_rgb(242_196_109/0.28)]"
          >
            <label htmlFor="pregunta-portada" className="sr-only">
              Escribe tu pregunta
            </label>
            <textarea
              id="pregunta-portada"
              rows={2}
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value)
              }}
              onKeyDown={handleKeyDown}
              placeholder="Por ejemplo: ¿qué necesito para abrir una bodega en mi casa?"
              className="min-h-12 flex-1 resize-none bg-transparent pt-1.5 leading-snug text-white outline-none placeholder:text-white/65"
            />
            <button
              type="submit"
              aria-label="Preguntar al asistente"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-[0.625rem] bg-[#f2c46d] text-[#14211f] transition-colors hover:bg-[#f6d48d]"
            >
              <ArrowUp size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </form>
          <p className="mt-3 max-w-xl text-sm text-white/60">
            Orienta según el TUPA 2024 y las normas posteriores. El trámite se presenta en la
            Municipalidad.
          </p>
        </div>
      </div>
      <div
        className={cx(CONTAINER, 'pointer-events-none absolute inset-x-0 bottom-6 z-10')}
        aria-hidden="true"
      >
        <span className="scroll-cue">
          <i />
          Continúa bajando
        </span>
      </div>
    </section>
  )
}

function Highlight({
  icon,
  tone,
  title,
  children,
}: {
  icon: ReactNode
  tone: Tone
  title: ReactNode
  children: ReactNode
}) {
  return (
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
  )
}

function Highlights({ total }: { total: number | undefined }) {
  // El total sube desde 0 cuando la portada entra.
  const shown = useCountUp(total, useIntroDone())
  return (
    <section aria-label="Qué ofrece el asistente" className="bg-surface border-line border-b">
      <div
        className={cx(
          CONTAINER,
          'md:divide-line grid gap-5 py-6 md:grid-cols-3 md:gap-0 md:divide-x md:*:px-7 md:*:first:pl-0',
        )}
      >
        <Highlight
          icon={<FileText size={18} strokeWidth={1.8} aria-hidden="true" />}
          tone="sky"
          title="Respuestas con fuente"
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
        >
          Te indica si una norma fue modificada o ya no está vigente.
        </Highlight>
        <Highlight
          icon={<List size={18} strokeWidth={1.8} aria-hidden="true" />}
          tone="bloom"
          title={
            <>
              {total !== undefined && (
                <>
                  <span className="count" aria-hidden="true">
                    {shown}
                  </span>
                  <span className="sr-only">{total}</span>{' '}
                </>
              )}
              trámites del TUPA 2024
            </>
          }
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
      <p role="alert" className="text-ink-muted">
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
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="rounded-panel h-44" />
        ))}
      </div>
    )
  }
  return (
    // Son nueve temas: tres columnas los reparten parejo. En pantallas anchas cada tarjeta pasa a
    // horizontal (dibujo a la izquierda) para no quedar como una caja alta casi vacía.
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {summarizeTopics(state.procedures).map((topic) => (
        <li key={topic.name}>
          <Link
            to={{ name: 'catalog', topic: topic.name }}
            data-vt-expand="expand"
            className={cx(
              'topic-card group border-line bg-surface rounded-panel hover:border-line-strong relative flex h-full flex-col p-5 transition-colors 2xl:grid 2xl:grid-cols-[auto_1fr] 2xl:content-center 2xl:gap-x-5',
              TONE_SCOPE[topicTone(topic.name)],
            )}
          >
            <TopicIllustration
              topic={topic.name}
              className="mb-3 -ml-1 h-[5.8rem] w-[7.75rem] 2xl:row-span-2 2xl:mb-0"
            />
            <span className="font-semibold tracking-tight 2xl:self-end 2xl:pr-6">{topic.name}</span>
            <span className="text-ink-muted text-sm 2xl:self-start">{topic.count} trámites</span>
            <ChevronRight
              size={18}
              aria-hidden="true"
              className="text-ink-muted group-hover:text-brand absolute top-5 right-5 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Popular() {
  const { state } = useProcedures()
  if (state.status !== 'ready') return null
  const popular = pickProcedures(state.procedures, POPULAR_SEARCHES).slice(0, 6)
  return (
    <ul className="border-line grid border-t md:grid-cols-2 md:gap-x-10 2xl:grid-cols-3">
      {popular.map((procedure) => (
        <li key={procedure.code} className="reveal-line border-line border-b">
          <Link
            to={{ name: 'procedure', code: procedure.code }}
            data-vt-expand="dossier"
            className="group flex items-center gap-4 py-4"
          >
            <span className="min-w-0 flex-1">
              <span
                data-vt-share="tram-titulo"
                className="group-hover:text-brand leading-snug transition-colors"
              >
                {procedure.name}
              </span>
            </span>
            <span className="text-ink-muted shrink-0 text-sm tabular-nums">
              {formatFee(procedure)}
            </span>
            <ChevronRight size={16} aria-hidden="true" className="text-ink-muted shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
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

  return (
    <SiteLayout current="home">
      <Hero />
      <Highlights total={total} />
      <div className={CONTAINER}>
        <ScrollHousesBand />

        <section aria-labelledby="temas">
          <SectionHeading
            id="temas"
            title="O explora los trámites por tema"
            lead="Los procedimientos del TUPA ordenados por tema, con su costo, plazo y requisitos."
            action={
              <Link
                to={{ name: 'catalog' }}
                className="text-brand hover:text-brand-hover flex shrink-0 items-center gap-1.5 font-medium pointer-coarse:min-h-11"
              >
                Ver todos los trámites <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
          <Topics />
        </section>

        <section aria-labelledby="populares">
          <SectionHeading
            id="populares"
            title="Lo que más se consulta"
            lead="Los trámites que la gente busca con más frecuencia."
          />
          <Popular />
        </section>
      </div>

      <HowItWorksTour />

      <div className={CONTAINER}>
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
                icon={<MapPin size={18} strokeWidth={1.8} aria-hidden="true" />}
                tone="clay"
                title="Sedes y horarios"
                extra={<OpenStatus officeId="palacio" />}
              >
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
                Tres pasos para obtener una respuesta que puedas comprobar.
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
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {GALLERY.map((photo) => (
              <li key={photo.src}>
                <figure className="reveal-photo group border-line bg-surface rounded-panel overflow-hidden border">
                  <div className="aspect-[4/3] overflow-hidden">
                    <Photo
                      src={photo.src}
                      sizes="(min-width: 1024px) 25vw, 50vw"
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
