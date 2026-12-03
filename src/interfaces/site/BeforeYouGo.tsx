import {
  ArrowRight,
  Ban,
  BookOpenText,
  Check,
  Landmark,
  MoveRight,
  ShieldCheck,
} from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { Link } from '@/interfaces/routing/Link'
import type { Route } from '@/interfaces/routing/routes'

import { DayBar } from './DayBar'
import { OfficeClock, OfficeNextChange } from './OfficeClock'
import { OpenStatus } from './OpenStatus'

// Los tres estados de una norma, con lo que significa cada uno (ver la página de vigencia).
const STAMPS = [
  {
    id: 'vigente',
    label: 'Vigente',
    icon: <Check size={15} strokeWidth={2} />,
    meaning: 'Está en vigor y se comprobó con una fuente oficial.',
  },
  {
    id: 'desplazada',
    label: 'Desplazada',
    icon: <MoveRight size={15} strokeWidth={2} />,
    meaning: 'Una norma posterior cambió una parte: se usa la más reciente.',
  },
  {
    id: 'derogada',
    label: 'Derogada',
    icon: <Ban size={15} strokeWidth={2} />,
    meaning: 'Ya no está en vigor: el asistente no la usa.',
  },
] as const

/**
 * Estados de una norma que se voltean (al pasar el mouse, al enfocarlos o al tocarlos) y muestran
 * qué significa cada uno. El significado está siempre en la página como descripción del botón.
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
                <span aria-hidden="true" className="stamp-icon">
                  {icon}
                </span>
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

function Guide({
  where,
  icon,
  title,
  to,
  text,
  children,
}: {
  where: string
  icon: ReactNode
  title: string
  to: Route
  text: ReactNode
  children?: ReactNode
}) {
  return (
    <li className="guide-card">
      <div className="flex items-center gap-3">
        <span className="guide-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="guide-where">{where}</span>
      </div>
      <h3 className="guide-title">
        <Link to={to} className="guide-link">
          {title}
          <ArrowRight size={16} aria-hidden="true" className="guide-arrow" />
        </Link>
      </h3>
      <p className="text-ink-muted mt-1 text-sm leading-relaxed">{text}</p>
      {children && <div className="guide-extra">{children}</div>}
    </li>
  )
}

/**
 * «Antes de ir a la Municipalidad»: tres tarjetas iguales a las del resto de la portada (borde
 * fino, superficie lisa y el verde azulado de la marca), cada una con su enlace: cómo usar el
 * asistente, la vigencia de las normas y las sedes con su horario.
 */
export function BeforeYouGo() {
  return (
    <ul className="guide-grid">
      <Guide
        where="En tu casa"
        icon={<BookOpenText size={18} strokeWidth={1.75} />}
        title="Cómo usar el asistente"
        to={{ name: 'how-to' }}
        text="El recorrido «Cómo funciona», paso a paso, y lo que el asistente no hace."
      />
      <Guide
        where="Con el asistente"
        icon={<ShieldCheck size={18} strokeWidth={1.75} />}
        title="Vigencia de las normas"
        to={{ name: 'validity' }}
        text="Qué significa que una norma esté vigente, desplazada o derogada. Pasa sobre un estado o tócalo."
      >
        <ValidityStamps />
      </Guide>
      <Guide
        where="En la Municipalidad"
        icon={<Landmark size={18} strokeWidth={1.75} />}
        title="Sedes y horarios"
        to={{ name: 'offices' }}
        text={
          <>
            <OfficeNextChange officeId="palacio" />
            Palacio Municipal y Estadio Ricardo Palma, mesa de partes virtual y central telefónica.
          </>
        }
      >
        <div className="flex items-center gap-2.5">
          <OfficeClock className="office-clock-sm" />
          <OpenStatus officeId="palacio" />
          <span className="text-ink-muted text-xs">Palacio Municipal</span>
        </div>
        <DayBar officeId="palacio" className="mt-3" />
      </Guide>
    </ul>
  )
}
