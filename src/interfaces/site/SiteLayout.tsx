import { MessageSquareText, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'

import { FontSizeButton } from '@/interfaces/components/FontSizeButton'
import { ThemeToggle } from '@/interfaces/components/ThemeToggle'
import { cx } from '@/interfaces/components/ui/cx'
import { Isotype } from '@/interfaces/components/ui/Isotype'
import { useOnlineStatus } from '@/interfaces/hooks/useOnlineStatus'
import { Link } from '@/interfaces/routing/Link'
import type { Route } from '@/interfaces/routing/routes'

/** Ancho y márgenes comunes del sitio público: todas las secciones se alinean al mismo borde. */
export const CONTAINER = 'mx-auto w-full max-w-[75rem] px-5 md:px-10'

export type SiteSection = 'home' | 'catalog' | 'offices' | 'how-to' | 'validity' | 'sources'

const NAV: readonly {
  section: SiteSection
  label: string
  route: Route
  secondary?: boolean
  wide?: boolean
}[] = [
  { section: 'home', label: 'Inicio', route: { name: 'home' }, wide: true },
  { section: 'catalog', label: 'Trámites', route: { name: 'catalog' } },
  { section: 'offices', label: 'Sedes y horarios', route: { name: 'offices' }, secondary: true },
  { section: 'how-to', label: 'Cómo usar', route: { name: 'how-to' }, secondary: true },
  // Desde lg, como los demás secundarios: en pantallas angostas no cabe sin volver a encimar la
  // cabecera; ahí se llega desde la portada («Ver las fuentes oficiales») y el pie de página.
  { section: 'sources', label: 'Fuentes', route: { name: 'sources' }, secondary: true },
]

function SiteHeader({ current }: { current: SiteSection | undefined }) {
  return (
    <header className="site-header border-line bg-paper sticky top-0 z-30 border-b">
      <div className={cx(CONTAINER, 'flex h-16 items-center gap-1 sm:gap-2')}>
        <Link
          to={{ name: 'home' }}
          className="rounded-control mr-1 flex shrink-0 items-center gap-2.5 py-1 pr-0 min-[400px]:pr-2 sm:mr-3"
          aria-label="Carabayllo, trámites municipales: ir al inicio"
        >
          <Isotype className="size-8" />
          <span className="hidden leading-tight min-[480px]:block">
            <span className="block font-semibold">Carabayllo</span>
            <span className="text-ink-muted hidden text-xs sm:block">Trámites municipales</span>
          </span>
        </Link>
        <nav aria-label="Sitio" className="flex min-w-0 items-center gap-1">
          {NAV.map(({ section, label, route, secondary, wide }) => (
            <Link
              key={section}
              to={route}
              aria-current={current === section ? 'page' : undefined}
              className={cx(
                'rounded-control text-ink-muted hover:bg-sunken hover:text-ink px-2 py-2 text-sm whitespace-nowrap transition-colors min-[400px]:px-3',
                'aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand aria-[current=page]:font-medium',
                secondary && 'hidden lg:inline-block',
                wide && 'hidden sm:inline-block',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <FontSizeButton />
          <ThemeToggle />
          <Link
            to={{ name: 'chat' }}
            className="bg-action text-on-action hover:bg-action-hover rounded-control inline-flex h-10 items-center gap-2 px-3 text-sm font-medium transition-colors min-[400px]:ml-1 sm:px-4"
          >
            <MessageSquareText size={18} strokeWidth={1.75} aria-hidden="true" />
            {/* Entre lg y xl el menú suma «Fuentes»: el botón usa la etiqueta corta para no partirse. */}
            <span className="hidden md:inline lg:hidden xl:inline">Preguntar al asistente</span>
            <span className="md:hidden lg:inline xl:hidden">Preguntar</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

export function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null
  return (
    <div role="status" className="bg-warn-soft border-line border-b">
      <p className={cx(CONTAINER, 'flex items-center gap-2.5 py-2 text-sm')}>
        <WifiOff size={18} strokeWidth={1.75} aria-hidden="true" className="text-warn shrink-0" />
        <span>
          <b className="font-semibold">Sin conexión.</b> Puedes seguir viendo los trámites ya
          cargados y las sedes. El asistente vuelve cuando regrese internet.
        </span>
      </p>
    </div>
  )
}

function SiteFooter() {
  const links: readonly (readonly [string, Route])[] = [
    ['Preguntar al asistente', { name: 'chat' }],
    ['Catálogo de trámites', { name: 'catalog' }],
    ['Sedes y horarios', { name: 'offices' }],
  ]
  const help: readonly (readonly [string, Route])[] = [
    ['Cómo usar el asistente', { name: 'how-to' }],
    ['Vigencia de las normas', { name: 'validity' }],
    ['Fuentes documentales', { name: 'sources' }],
  ]
  return (
    <footer className="border-line text-ink-muted mt-24 border-t text-sm">
      <div className={cx(CONTAINER, 'grid gap-10 py-12 md:grid-cols-[1.6fr_1fr_1fr]')}>
        <div>
          <p className="text-ink mb-3 flex items-center gap-2.5 font-semibold">
            <Isotype className="size-6" />
            Carabayllo · Trámites municipales
          </p>
          <p className="max-w-md leading-relaxed">
            Información tomada del Texto Único de Procedimientos Administrativos 2024 (Ordenanza
            505-2024/MDC) y de normas posteriores. Este sitio orienta; el trámite se presenta en la
            mesa de partes de la Municipalidad.
          </p>
        </div>
        {(
          [
            ['Servicios', links],
            ['Ayuda', help],
          ] as const
        ).map(([title, items]) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-ink mb-3 text-xs font-semibold tracking-wider uppercase">
              {title}
            </h2>
            <ul className="grid gap-2">
              {items.map(([label, route]) => (
                <li key={label}>
                  <Link to={route} className="hover:text-brand transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className={cx(CONTAINER, 'border-line border-t py-6 text-xs leading-relaxed')}>
        Fotos de{' '}
        <a
          className="underline underline-offset-2"
          href="https://commons.wikimedia.org/wiki/Category:Carabayllo_District"
          target="_blank"
          rel="noreferrer noopener"
        >
          Wikimedia Commons
        </a>
        : C. Santana (dominio público); Joseperuano, Percy Patrick Yamo Cruz, Yhhue91 y Edin Romero
        (
        <a
          className="underline underline-offset-2"
          href="https://creativecommons.org/licenses/by-sa/4.0/deed.es"
          target="_blank"
          rel="noreferrer noopener"
        >
          CC BY-SA 4.0
        </a>
        ).
      </p>
    </footer>
  )
}

/** Estructura de las páginas públicas: cabecera con menú, aviso sin conexión, contenido y pie. */
export function SiteLayout({ current, children }: { current?: SiteSection; children: ReactNode }) {
  return (
    <div data-screen className="bg-paper flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="bg-action text-on-action rounded-control sr-only z-50 px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Ir al contenido
      </a>
      <SiteHeader current={current} />
      <OfflineBanner />
      <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}

/** Título de página con su bajada. */
export function PageHeading({ title, lead }: { title: ReactNode; lead?: ReactNode }) {
  return (
    <div className="pt-10 pb-6 md:pt-14">
      <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h1>
      {lead && <p className="text-ink-muted mt-3 max-w-2xl text-lg text-pretty">{lead}</p>}
    </div>
  )
}

/** Encabezado de sección con subtítulo y un enlace opcional a la derecha. Sube al entrar en pantalla. */
export function SectionHeading({
  id,
  title,
  lead,
  action,
}: {
  id: string
  title: string
  lead?: string
  action?: ReactNode
}) {
  return (
    <div className="reveal mt-16 mb-6 flex flex-col gap-3 md:mt-20 md:flex-row md:items-end md:justify-between md:gap-6">
      <div>
        <h2 id={id} className="text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        {lead && <p className="text-ink-muted mt-1.5 max-w-2xl">{lead}</p>}
      </div>
      {action}
    </div>
  )
}
