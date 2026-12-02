import type { CSSProperties, ReactNode } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { Link } from '@/interfaces/routing/Link'
import type { Route } from '@/interfaces/routing/routes'

import { Photo } from './Photo'
import { CONTAINER } from './SiteLayout'
import { PeaksEdge } from './StoryHero'
import { BANNER_COLOR } from './topic-look'

export interface Crumb {
  readonly label: string
  readonly to?: Route
}

export interface PageBannerProps {
  readonly title: ReactNode
  readonly lead?: ReactNode
  /** Migas de pan después de «Inicio»; la última es la página actual. */
  readonly crumbs: readonly Crumb[]
  /** Foto del distrito (ruta del JPG original) que se difumina y se tiñe detrás del título. */
  readonly photo: string
  /** Color del teñido; por defecto, el verde petróleo de las cabeceras. */
  readonly color?: string
  /** Ilustración grande a la derecha (por ejemplo, la del tema elegido). */
  readonly art?: ReactNode
  /** Cifras u otros datos bajo el título. */
  readonly children?: ReactNode
  /** Clase para el contenedor (por ejemplo, un ancho máximo menor). */
  readonly containerClassName?: string
}

/**
 * Cabecera de sección «Del cerro al río»: foto difuminada y teñida de un color oscuro, migas de
 * pan, título grande, bajada y cifras; abajo, un borde con forma de cerros. Es oscura en los dos
 * temas (el resto de la página sigue claro por defecto).
 */
export function PageBanner({
  title,
  lead,
  crumbs,
  photo,
  color = BANNER_COLOR,
  art,
  children,
  containerClassName,
}: PageBannerProps) {
  return (
    <div className="page-banner" style={{ '--c': color } as CSSProperties}>
      <div className="page-banner-photo" aria-hidden="true">
        <Photo src={photo} sizes="100vw" decoding="async" className="size-full object-cover" />
      </div>
      <div className={cx(CONTAINER, 'page-banner-inner', containerClassName)}>
        <nav aria-label="Ruta" className="page-banner-crumbs">
          <ol>
            <li>
              <Link to={{ name: 'home' }}>Inicio</Link>
            </li>
            {crumbs.map((crumb, index) => (
              <li key={crumb.label}>
                {crumb.to && index < crumbs.length - 1 ? (
                  <Link to={crumb.to}>{crumb.label}</Link>
                ) : (
                  <span aria-current={index === crumbs.length - 1 ? 'page' : undefined}>
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="page-banner-main">
          <div className="min-w-0">
            <h1 className="page-banner-title">{title}</h1>
            {lead && <p className="page-banner-lead">{lead}</p>}
            {children}
          </div>
          {art && (
            <div className="page-banner-art" aria-hidden="true">
              {art}
            </div>
          )}
        </div>
      </div>
      <PeaksEdge className="page-banner-peaks" />
    </div>
  )
}

/** Cifras grandes de una cabecera (número arriba, rótulo abajo). */
export function BannerFigures({
  figures,
}: {
  figures: readonly (readonly [value: ReactNode, label: string])[]
}) {
  return (
    <dl className="page-banner-figures">
      {figures.map(([value, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
