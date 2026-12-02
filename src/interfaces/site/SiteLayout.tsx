import { ChevronRight, Menu, MessageSquareText, WifiOff, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { FontSizeButton } from '@/interfaces/components/FontSizeButton'
import { ThemeToggle } from '@/interfaces/components/ThemeToggle'
import { cx } from '@/interfaces/components/ui/cx'
import { Isotype } from '@/interfaces/components/ui/Isotype'
import { useInViewport } from '@/interfaces/hooks/useInViewport'
import { useOnlineStatus } from '@/interfaces/hooks/useOnlineStatus'
import { useOverHero } from '@/interfaces/hooks/useOverHero'
import { Link } from '@/interfaces/routing/Link'
import type { Route } from '@/interfaces/routing/routes'

import { BackToTop } from './BackToTop'
import { FooterSkyline } from './FooterSkyline'
import { PHOTO_CREDITS } from './photo-credits'

/**
 * Ancho y márgenes comunes del sitio público: todas las secciones se alinean al mismo borde.
 * El ancho máximo sale de `--site-max` (crece en pantallas muy anchas; ver `index.css`) y los
 * márgenes respetan la muesca de los celulares en horizontal (`.site-pad`, en `site.css`).
 * Una página de lectura lo angosta con su propio valor: `cx(CONTAINER, '[--site-max:56rem]')`.
 */
export const CONTAINER = 'site-pad mx-auto w-full max-w-(--site-max)'

export type SiteSection = 'home' | 'catalog' | 'offices' | 'how-to' | 'validity' | 'sources'

const NAV: readonly {
  section: SiteSection
  label: string
  route: Route
  secondary?: boolean
}[] = [
  { section: 'home', label: 'Inicio', route: { name: 'home' } },
  { section: 'catalog', label: 'Trámites', route: { name: 'catalog' } },
  { section: 'offices', label: 'Sedes y horarios', route: { name: 'offices' }, secondary: true },
  { section: 'how-to', label: 'Cómo usar', route: { name: 'how-to' }, secondary: true },
  { section: 'sources', label: 'Fuentes', route: { name: 'sources' }, secondary: true },
]

// En el menú desplegable cabe todo, también la vigencia de las normas (que en la barra no entra).
const MENU: readonly { section: SiteSection; label: string; route: Route }[] = [
  ...NAV,
  { section: 'validity', label: 'Vigencia de las normas', route: { name: 'validity' } },
]

const NAV_LINK = cx(
  'rounded-control text-ink-muted hover:bg-sunken hover:text-ink h-11 items-center px-3 text-sm whitespace-nowrap transition-colors',
  'aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand aria-[current=page]:font-medium',
)

/**
 * Menú desplegable para cuando los enlaces no caben en la barra (ver SiteHeader).
 * Es un botón con `aria-expanded` que muestra la lista justo debajo de la cabecera; se cierra
 * con Escape (el foco vuelve al botón), al tocar fuera o al elegir un enlace.
 */
function MobileMenu({ current }: { current: SiteSection | undefined }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    function closeOutside(event: PointerEvent) {
      const target = event.target as Node
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOutside)
    }
  }, [open])

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="menu-sitio"
        aria-label="Menú"
        title="Menú"
        onClick={() => {
          setOpen((value) => !value)
        }}
        className="text-ink hover:bg-sunken aria-expanded:bg-sunken inline-flex size-[max(44px,2.5rem)] shrink-0 items-center justify-center rounded-full transition-colors @min-[56rem]:hidden"
      >
        {open ? (
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>
      <div
        ref={panel}
        id="menu-sitio"
        hidden={!open}
        className="border-line bg-paper absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b shadow-[0_12px_24px_rgb(16_24_32/0.08)] @min-[56rem]:hidden"
      >
        <nav aria-label="Menú" className={cx(CONTAINER, 'py-2')}>
          <ul className="grid gap-0.5 sm:grid-cols-2 sm:gap-x-4">
            {MENU.map(({ section, label, route }) => (
              <li key={section}>
                <Link
                  to={route}
                  aria-current={current === section ? 'page' : undefined}
                  onClick={() => {
                    setOpen(false)
                  }}
                  className={cx(NAV_LINK, 'flex min-h-12 text-base')}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  )
}

/**
 * Cabecera del sitio. Lo que se muestra depende del ancho de la propia barra medido en rem
 * (consultas de contenedor), no del ancho de la ventana: así se reacomoda igual con el botón
 * «AA» al máximo o con el zoom, sin encimarse. En angosto quedan el logo, «AA», el tema,
 * «Preguntar» y el botón de menú; luego se suman «Inicio» y «Trámites»; con todo el ancho, todos
 * los enlaces y ya no hay menú. Si ni así cabe, «Preguntar» queda solo con su icono (el texto
 * sigue para los lectores de pantalla). Los botones miden al menos 44 px para el dedo.
 */
function SiteHeader({
  current,
  overHero = false,
}: {
  current: SiteSection | undefined
  overHero?: boolean
}) {
  const over = useOverHero(overHero)
  return (
    <header
      data-home={overHero || undefined}
      data-over={over || undefined}
      className="site-header border-line bg-paper sticky top-0 z-30 border-b"
    >
      <div className={cx(CONTAINER, '@container flex h-16 items-center gap-1 sm:gap-2')}>
        <Link
          to={{ name: 'home' }}
          className="rounded-control mr-1 flex min-h-11 min-w-[44px] shrink-0 items-center gap-2.5 pr-0 min-[400px]:pr-2 sm:mr-3"
          aria-label="Carabayllo, trámites municipales: ir al inicio"
        >
          <Isotype className="size-8" />
          <span className="hidden leading-tight @min-[25rem]:block">
            <span className="block font-semibold">Carabayllo</span>
            <span className="text-ink-muted hidden text-xs @min-[34rem]:block">
              Trámites municipales
            </span>
          </span>
        </Link>
        <nav aria-label="Sitio" className="flex min-w-0 items-center gap-1">
          {NAV.map(({ section, label, route, secondary }) => (
            <Link
              key={section}
              to={route}
              aria-current={current === section ? 'page' : undefined}
              className={cx(
                NAV_LINK,
                secondary ? 'hidden @min-[56rem]:inline-flex' : 'hidden @min-[38rem]:inline-flex',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-0.5 min-[400px]:gap-1">
          <FontSizeButton />
          <ThemeToggle />
          <Link
            to={{ name: 'chat' }}
            className="bg-action text-on-action hover:bg-action-hover rounded-control inline-flex h-[max(44px,2.5rem)] min-w-[max(44px,2.5rem)] shrink-0 items-center justify-center gap-2 px-3 text-sm font-medium transition-colors min-[400px]:ml-1 sm:px-4"
          >
            <MessageSquareText size={18} strokeWidth={1.75} aria-hidden="true" />
            {/* Con todos los enlaces a la vista, la etiqueta larga solo cabe en una barra ancha. */}
            <span className="hidden @min-[62rem]:inline">Preguntar al asistente</span>
            <span className="@max-[19.5rem]:sr-only @min-[62rem]:hidden">Preguntar</span>
          </Link>
          <MobileMenu current={current} />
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

/**
 * Pie del sitio: horizonte de línea que se dibuja al verse (la bandera ondea unas veces cada vez
 * que el pie aparece), enlaces con subrayado que se dibuja y flecha, créditos de todas las fotos
 * en un desplegable y «Volver arriba» con el anillo de avance.
 */
function SiteFooter() {
  const { ref, inView } = useInViewport<HTMLElement>({ amount: 0.2 })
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
    <footer
      ref={ref}
      data-wave={inView || undefined}
      className="site-footer border-line text-ink-muted relative mt-24 border-t text-sm"
    >
      <FooterSkyline />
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
            <ul className="grid gap-2 pointer-coarse:gap-0">
              {items.map(([label, route]) => (
                <li key={label}>
                  <Link
                    to={route}
                    className="footer-link hover:text-brand focus-visible:text-brand inline-flex items-center gap-1.5 transition-colors pointer-coarse:min-h-11"
                  >
                    <span className="footer-link-text">{label}</span>
                    <span className="footer-link-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div
        className={cx(
          CONTAINER,
          'border-line flex flex-wrap items-start justify-between gap-4 border-t pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-xs leading-relaxed',
        )}
      >
        <details className="photo-credits min-w-0 flex-[1_1_18rem]">
          <summary className="cursor-pointer pointer-coarse:min-h-11">
            <ChevronRight size={14} aria-hidden="true" className="photo-credits-chevron" />
            Fotos de{' '}
            <a
              className="underline underline-offset-2"
              href="https://commons.wikimedia.org/wiki/Category:Carabayllo_District"
              target="_blank"
              rel="noreferrer noopener"
            >
              Wikimedia Commons
            </a>{' '}
            ({PHOTO_CREDITS.length}): ver autores y licencias
          </summary>
          <ul className="photo-credits-list" aria-label="Créditos de las fotos">
            {PHOTO_CREDITS.map((credit) => (
              <li key={credit.src}>
                <a
                  className="font-medium underline underline-offset-2"
                  href={credit.page}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {credit.place}
                </a>
                {' · '}
                {credit.author}
                {' · '}
                {credit.licenseUrl ? (
                  <a
                    className="underline underline-offset-2"
                    href={credit.licenseUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {credit.license}
                  </a>
                ) : (
                  credit.license
                )}
              </li>
            ))}
          </ul>
        </details>
        <BackToTop />
      </div>
    </footer>
  )
}

/** Estructura de las páginas públicas: cabecera con menú, aviso sin conexión, contenido y pie. */
export function SiteLayout({ current, children }: { current?: SiteSection; children: ReactNode }) {
  // En la portada la cabecera va transparente sobre las fotos (sin conexión, el aviso va debajo
  // de la cabecera y la portada no puede subir bajo ella: se queda con su fondo normal).
  const online = useOnlineStatus()
  return (
    <div data-screen className="bg-paper flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="bg-action text-on-action rounded-control sr-only z-50 px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Ir al contenido
      </a>
      <SiteHeader current={current} overHero={current === 'home' && online} />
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
        {lead && <p className="text-ink-muted mt-1.5 max-w-[62ch]">{lead}</p>}
      </div>
      {action}
    </div>
  )
}
