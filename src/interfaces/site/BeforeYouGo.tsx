import { ArrowRight, Ban, Check, House, Landmark, MessageSquareText, MoveRight } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { HousesBand } from '@/interfaces/illustrations/HousesBand'
import { Link } from '@/interfaces/routing/Link'
import type { Route } from '@/interfaces/routing/routes'

import { DayBar } from './DayBar'
import { OfficeClock, OfficeNextChange } from './OfficeClock'
import { OpenStatus } from './OpenStatus'
import { TONE_SCOPE, type Tone } from './tones'

// Los tres estados de una norma, con lo que significa cada uno (ver la página de vigencia).
const STAMPS = [
  {
    id: 'vigente',
    label: 'Vigente',
    icon: <Check size={15} strokeWidth={2.2} />,
    meaning: 'Está en vigor y se comprobó con una fuente oficial.',
  },
  {
    id: 'desplazada',
    label: 'Desplazada',
    icon: <MoveRight size={15} strokeWidth={2.2} />,
    meaning: 'Una norma posterior cambió una parte: se usa la más reciente.',
  },
  {
    id: 'derogada',
    label: 'Derogada',
    icon: <Ban size={15} strokeWidth={2.2} />,
    meaning: 'Ya no está en vigor: el asistente no la usa.',
  },
] as const

/**
 * Sellos que se voltean (al pasar el mouse, al enfocarlos o al tocarlos) y muestran qué significa
 * cada estado. El significado está siempre en la página como descripción del botón.
 */
function ValidityStamps() {
  const base = useId()
  const [flipped, setFlipped] = useState<string>()
  return (
    <ul className="stamps" aria-label="Estados de una norma">
      {STAMPS.map(({ id, label, icon, meaning }) => (
        <li key={id}>
          <button
            type="button"
            className="stamp"
            data-state={id}
            aria-pressed={flipped === id}
            aria-describedby={`${base}-${id}`}
            onClick={() => {
              setFlipped((current) => (current === id ? undefined : id))
            }}
          >
            <span className="stamp-inner">
              <span className="stamp-face stamp-front">
                <span aria-hidden="true">{icon}</span>
                {label}
              </span>
              {/* Fuera del nombre del botón; se lee como su descripción (aria-describedby). */}
              <span className="stamp-face stamp-back" id={`${base}-${id}`} aria-hidden="true">
                {meaning}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function Stop({
  step,
  where,
  pin,
  tone,
  title,
  to,
  text,
  children,
}: {
  step: number
  where: string
  pin: ReactNode
  tone: Tone
  title: string
  to: Route
  text: ReactNode
  children: ReactNode
}) {
  return (
    <li className={cx('route-stop', TONE_SCOPE[tone])}>
      <span className="route-pin" aria-hidden="true">
        {pin}
      </span>
      <span className="route-where">
        <span className="sr-only">Parada {step}: </span>
        {where}
      </span>
      <article className="route-card">
        <h3 className="route-title">
          <Link to={to} className="route-link">
            {title}
            <ArrowRight size={16} aria-hidden="true" className="route-arrow" />
          </Link>
        </h3>
        <p className="text-ink-muted mt-1 text-sm leading-relaxed">{text}</p>
        <div className="route-extra">{children}</div>
      </article>
    </li>
  )
}

/**
 * «Antes de ir a la Municipalidad» como una ruta: de tu casa, al asistente, a la Municipalidad.
 * Una línea une las tres paradas y se dibuja al bajar (`animation-timeline: view()`; sin eso o
 * con movimiento reducido, ya está dibujada).
 */
export function BeforeYouGo() {
  return (
    <div className="route">
      <div className="route-track" aria-hidden="true">
        <i />
      </div>
      <ol className="route-stops">
        <Stop
          step={1}
          where="En tu casa"
          pin={<House size={18} strokeWidth={1.8} />}
          tone="sky"
          title="Cómo usar el asistente"
          to={{ name: 'how-to' }}
          text="El recorrido «Cómo funciona», paso a paso, y lo que el asistente no hace."
        >
          <div className="route-town" aria-hidden="true">
            <HousesBand draw={false} className="block h-auto w-full" />
          </div>
        </Stop>
        <Stop
          step={2}
          where="Con el asistente"
          pin={<MessageSquareText size={18} strokeWidth={1.8} />}
          tone="bloom"
          title="Vigencia de las normas"
          to={{ name: 'validity' }}
          text="Qué significa que una norma esté vigente, desplazada o derogada. Pasa sobre un sello o tócalo."
        >
          <ValidityStamps />
        </Stop>
        <Stop
          step={3}
          where="En la Municipalidad"
          pin={<Landmark size={18} strokeWidth={1.8} />}
          tone="clay"
          title="Sedes y horarios"
          to={{ name: 'offices' }}
          text={
            <>
              <OfficeNextChange officeId="palacio" />
              Palacio Municipal y Estadio Ricardo Palma, mesa de partes virtual y central
              telefónica.
            </>
          }
        >
          <div className="flex items-center gap-2.5">
            <OfficeClock className="office-clock-sm" />
            <OpenStatus officeId="palacio" />
            <span className="text-ink-muted text-xs">Palacio Municipal</span>
          </div>
          <DayBar officeId="palacio" className="mt-3" />
        </Stop>
      </ol>
    </div>
  )
}
