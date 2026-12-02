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
import { useState, type KeyboardEvent, type ReactNode, type SubmitEvent } from 'react'

import { pickProcedures, summarizeTopics } from '@/application/browse-procedures'
import { cx } from '@/interfaces/components/ui/cx'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { HousesBand } from '@/interfaces/illustrations/HousesBand'
import { TopicIllustration } from '@/interfaces/illustrations/TopicIllustration'
import { Townscape } from '@/interfaces/illustrations/Townscape'
import { formatFee } from '@/interfaces/procedures/format'
import { useProcedures } from '@/interfaces/procedures/useProcedures'
import { Link } from '@/interfaces/routing/Link'
import { navigate } from '@/interfaces/routing/routes'
import { HeroCarousel } from '@/interfaces/site/HeroCarousel'
import { OpenStatus } from '@/interfaces/site/OpenStatus'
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

function Hero() {
  const [question, setQuestion] = useState('')

  function ask() {
    const text = question.trim()
    if (text) navigate({ name: 'chat', question: text })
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
      className="hero relative flex min-h-[min(36rem,62vh)] items-center overflow-hidden text-white"
    >
      <HeroCarousel />
      <div className={cx(CONTAINER, 'relative z-10 py-14 md:py-20')}>
        <div className="max-w-xl">
          <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.1em] text-white/70 uppercase">
            <span aria-hidden="true" className="h-0.5 w-5 bg-[#f2c46d]" />
            Asistente de trámites · Carabayllo
          </p>
          <h1
            id="portada-titulo"
            className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance md:text-5xl"
          >
            Pregunta lo que necesitas sobre tus{' '}
            <span className="whitespace-nowrap text-[#f2c46d]">trámites municipales</span>
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-white/80">
            Escríbelo con tus propias palabras. El asistente te responde con costos, plazos y
            requisitos, y te indica de qué documento oficial sale cada dato.
          </p>
          <form
            onSubmit={handleSubmit}
            className="mt-8 flex items-end gap-2.5 rounded-[0.875rem] border border-white/20 bg-[#061014]/55 py-2.5 pr-2.5 pl-4 shadow-[0_12px_32px_rgb(0_0_0/0.22)] backdrop-blur-sm focus-within:border-white/55 focus-within:shadow-[0_0_0_3px_rgb(242_196_109/0.28)]"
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
          <p className="mt-3 text-sm text-white/60">
            Orienta según el TUPA 2024 y las normas posteriores. El trámite se presenta en la
            Municipalidad.
          </p>
        </div>
      </div>
    </section>
  )
}

function Highlight({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="bg-brand-soft text-brand grid size-9 shrink-0 place-items-center rounded-[0.5625rem]">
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
          title="Respuestas con fuente"
        >
          Cada dato indica la norma y la página de donde sale.
        </Highlight>
        <Highlight
          icon={<ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />}
          title="Avisa los cambios"
        >
          Te indica si una norma fue modificada o ya no está vigente.
        </Highlight>
        <Highlight
          icon={<List size={18} strokeWidth={1.8} aria-hidden="true" />}
          title={`${total === undefined ? '' : `${String(total)} `}trámites del TUPA 2024`}
        >
          ¿Prefieres buscar tú? Revisa costos, plazos y requisitos.
          <Link
            to={{ name: 'catalog' }}
            className="text-brand hover:text-brand-hover mt-1 flex items-center gap-1.5 font-medium"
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
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {summarizeTopics(state.procedures).map((topic) => (
        <li key={topic.name}>
          <Link
            to={{ name: 'catalog', topic: topic.name }}
            className="topic-card group border-line bg-surface rounded-panel hover:border-line-strong relative flex h-full flex-col p-5 transition-colors"
          >
            <TopicIllustration topic={topic.name} className="mb-3 -ml-1 h-[5.8rem] w-[7.75rem]" />
            <span className="font-semibold tracking-tight">{topic.name}</span>
            <span className="text-ink-muted text-sm">{topic.count} trámites</span>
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
    <ul className="border-line grid border-t md:grid-cols-2 md:gap-x-10">
      {popular.map((procedure) => (
        <li key={procedure.code} className="border-line border-b">
          <Link
            to={{ name: 'procedure', code: procedure.code }}
            className="group flex items-center gap-4 py-4"
          >
            <span className="group-hover:text-brand min-w-0 flex-1 leading-snug transition-colors">
              {procedure.name}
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
  title,
  extra,
  children,
}: {
  to: Parameters<typeof Link>[0]['to']
  icon: ReactNode
  title: string
  extra?: ReactNode
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      className="border-line bg-surface rounded-panel hover:border-line-strong block h-full p-5 transition-colors"
    >
      <span className="bg-brand-soft text-brand mb-4 grid size-9 place-items-center rounded-[0.5625rem]">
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

export function HomePage() {
  const { state } = useProcedures()
  const total = state.status === 'ready' ? state.procedures.length : undefined

  return (
    <SiteLayout current="home">
      <Hero />
      <Highlights total={total} />
      <div className={CONTAINER}>
        <HousesBand className="text-ink-muted mx-auto mt-12 block h-auto w-full max-w-3xl" />

        <section aria-labelledby="temas">
          <SectionHeading
            id="temas"
            title="O explora los trámites por tema"
            lead="Los procedimientos del TUPA ordenados por tema, con su costo, plazo y requisitos."
            action={
              <Link
                to={{ name: 'catalog' }}
                className="text-brand hover:text-brand-hover flex shrink-0 items-center gap-1.5 font-medium"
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
                title="Cómo usar el asistente"
              >
                Tres pasos para obtener una respuesta que puedas comprobar.
              </InfoCard>
            </li>
            <li>
              <InfoCard
                to={{ name: 'validity' }}
                icon={<ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />}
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
                <figure className="group border-line bg-surface rounded-panel overflow-hidden border">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={photo.src}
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

        <Townscape className="mx-auto mt-20 block h-auto w-full max-w-3xl" />
      </div>
    </SiteLayout>
  )
}
