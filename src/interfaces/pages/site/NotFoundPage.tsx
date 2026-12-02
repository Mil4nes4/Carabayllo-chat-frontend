import { CircleHelp, Clock, List, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { useCardLight, useMagnetic } from '@/interfaces/fx/cursor-effects'
import { Link } from '@/interfaces/routing/Link'
import type { Route } from '@/interfaces/routing/routes'
import { LeaningSignpost } from '@/interfaces/site/LeaningSignpost'
import { requestedPath } from '@/interfaces/site/not-found'
import { SiteLayout } from '@/interfaces/site/SiteLayout'
import { TONE_SOFT, type Tone } from '@/interfaces/site/tones'

const SHORTCUTS: readonly {
  route: Route
  title: string
  detail: string
  tone: Tone
  icon: ReactNode
}[] = [
  {
    route: { name: 'catalog' },
    title: 'Trámites',
    detail: 'Costos, plazos y requisitos',
    tone: 'clay',
    icon: <List size={18} strokeWidth={1.8} aria-hidden="true" />,
  },
  {
    route: { name: 'offices' },
    title: 'Sedes y horarios',
    detail: 'Dónde y cuándo atienden',
    tone: 'sky',
    icon: <Clock size={18} strokeWidth={1.8} aria-hidden="true" />,
  },
  {
    route: { name: 'how-to' },
    title: 'Cómo usar',
    detail: 'El asistente en tres pasos',
    tone: 'brand',
    icon: <CircleHelp size={18} strokeWidth={1.8} aria-hidden="true" />,
  },
  {
    route: { name: 'validity' },
    title: 'Vigencia de las normas',
    detail: 'Vigente, desplazada o derogada',
    tone: 'bloom',
    icon: <ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />,
  },
]

export function NotFoundContent({
  title = 'Esta página no existe',
  message = 'Puede que el enlace esté incompleto o que la página se haya movido.',
}: {
  title?: string
  message?: string
}) {
  const magnet = useMagnetic()
  const cardLight = useCardLight({ tilt: 3 })
  const path = requestedPath(window.location.pathname)
  return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <LeaningSignpost className="mx-auto h-auto w-56" />
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-ink-muted mt-2">{message}</p>
      {path !== '/' && (
        <p className="mt-3">
          <span className="nf-path">
            Dirección pedida: <code>{path}</code>
          </span>
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          ref={magnet}
          to={{ name: 'home' }}
          className="fx-magnet fx-shine bg-action text-on-action hover:bg-action-hover rounded-control inline-flex h-11 items-center px-4 text-sm font-medium"
        >
          <span className="fx-magnet-label">Ir al inicio</span>
        </Link>
        <Link
          ref={magnet}
          to={{ name: 'chat' }}
          className="fx-magnet border-line-strong bg-surface hover:bg-sunken rounded-control inline-flex h-11 items-center border px-4 text-sm font-medium"
        >
          <span className="fx-magnet-label">Preguntar al asistente</span>
        </Link>
      </div>
      <h2 className="sr-only">Quizá buscabas</h2>
      <ul className="nf-shortcuts">
        {SHORTCUTS.map((item) => (
          <li key={item.title}>
            <Link
              ref={cardLight}
              to={item.route}
              className="nf-shortcut fx-light fx-tilt border-line bg-surface rounded-panel border"
            >
              <span className={cx(TONE_SOFT[item.tone], 'nf-shortcut-icon')}>{item.icon}</span>
              <span className="min-w-0">
                <b className="block font-semibold">{item.title}</b>
                <small className="text-ink-muted block text-xs">{item.detail}</small>
              </span>
              <span className="nf-shortcut-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <SiteLayout>
      <NotFoundContent />
    </SiteLayout>
  )
}
