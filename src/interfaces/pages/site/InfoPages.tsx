import { Ban, Check, CircleAlert, Globe, Mail, MoveRight, Navigation, Phone } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

import { cx } from '@/interfaces/components/ui/cx'
import { useInViewport } from '@/interfaces/hooks/useInViewport'
import { useMinuteClock } from '@/interfaces/hooks/useMinuteClock'
import {
  AskStepArt,
  PresentStepArt,
  SourcesStepArt,
  StadiumArt,
} from '@/interfaces/illustrations/StateArt'
import {
  DESK_EMAIL,
  directionsUrl,
  OFFICES,
  PHONE,
  OFFICES_ADDRESS_SOURCE,
  VIRTUAL_DESK_URL,
  type Office,
} from '@/interfaces/site/offices'
import { CopyButton } from '@/interfaces/site/CopyButton'
import { DayBar } from '@/interfaces/site/DayBar'
import { HowItWorksTour } from '@/interfaces/site/HowItWorksTour'
import { OfficeLive } from '@/interfaces/site/OfficeClock'
import { PageBanner } from '@/interfaces/site/PageBanner'
import { Photo } from '@/interfaces/site/Photo'
import { RiseWords } from '@/interfaces/site/RiseWords'
import { CONTAINER, PageHeading, SiteLayout } from '@/interfaces/site/SiteLayout'
import { ValidityTimeline } from '@/interfaces/site/ValidityTimeline'

const CARD = 'border-line bg-surface rounded-panel border'

// Foto de fondo de cada sede. No hay una foto libre del Estadio Ricardo Palma: su tarjeta usa un
// degradado del mismo tono con su dibujo de línea.
const OFFICE_PHOTOS: Partial<Record<Office['id'], { src: string; alt: string }>> = {
  palacio: {
    src: '/fotos/palacio-municipal.jpg',
    alt: 'Edificio del Palacio Municipal de Carabayllo',
  },
}

/** Correo que solo se corta antes de la arroba o del dominio, nunca a mitad de palabra. */
function EmailBreaks({ email }: { email: string }) {
  const [user = '', domain = ''] = email.split('@')
  const dot = domain.indexOf('.')
  return (
    <>
      {user}
      <wbr />@{dot > 0 ? domain.slice(0, dot) : domain}
      {dot > 0 && (
        <>
          <wbr />
          {domain.slice(dot)}
        </>
      )}
    </>
  )
}

export function OfficesPage() {
  const now = useMinuteClock()
  return (
    <SiteLayout current="offices">
      <PageBanner
        title="Sedes y horarios de atención"
        lead={`Dónde presentar documentos en persona y cómo hacerlo en línea. Central telefónica ${PHONE}.`}
        crumbs={[{ label: 'Sedes y horarios' }]}
        photo="/fotos/palacio-municipal.jpg"
        containerClassName="[--site-max:64rem]"
      />
      <div className={cx(CONTAINER, 'pt-8 [--site-max:64rem]')}>
        <div className="grid gap-4 md:grid-cols-2">
          {OFFICES.map((office) => {
            const photo = OFFICE_PHOTOS[office.id]
            const directions = directionsUrl(office)
            return (
              <article key={office.id} className="office-card">
                {photo ? (
                  <div className="office-card-photo">
                    <Photo
                      src={photo.src}
                      sizes="(min-width: 768px) 32rem, 100vw"
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ) : (
                  <div className="office-card-pattern" aria-hidden="true" />
                )}
                <OfficeLive officeId={office.id} />
                {/* Sin foto, el dibujo del estadio va en su propio espacio, sin cruzar el título. */}
                {!photo && (
                  <div className="office-card-art" aria-hidden="true">
                    <StadiumArt />
                  </div>
                )}
                <h2 className="text-2xl font-bold tracking-tight">{office.name}</h2>
                {office.address && <p className="office-address">{office.address}</p>}
                <dl className="mt-2 divide-y divide-white/20 text-[0.9375rem]">
                  {office.schedule.map(({ label, hours, days }) => {
                    const today = days.includes(now.getDay())
                    return (
                      <div
                        key={label}
                        data-today={today || undefined}
                        className="office-row flex justify-between gap-3 py-2"
                      >
                        <dt className="text-white/85">
                          {label}
                          {today && <span className="office-today">Hoy</span>}
                        </dt>
                        <dd className="font-medium tabular-nums">{hours}</dd>
                      </div>
                    )
                  })}
                </dl>
                <DayBar officeId={office.id} className="mt-1" />
                {directions && (
                  <a
                    href={directions}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="office-directions"
                  >
                    <Navigation size={16} strokeWidth={1.8} aria-hidden="true" />
                    Cómo llegar
                    <span className="sr-only"> a {office.name} (Google Maps, pestaña nueva)</span>
                  </a>
                )}
              </article>
            )
          })}
        </div>
        <ul aria-label="Otras formas de atención" className="office-actions">
          <li>
            <a
              href={VIRTUAL_DESK_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="office-action"
              data-icon="globe"
            >
              <span className="office-action-icon" aria-hidden="true">
                <Globe size={20} strokeWidth={1.7} />
              </span>
              <span className="min-w-0">
                <span className="office-action-label">Mesa de partes virtual</span>
                <span className="office-action-value text-brand underline underline-offset-4">
                  web.municarabayllo.gob.pe/
                  <wbr />
                  servicios/
                  <wbr />
                  mesadepartesvirtual
                </span>
                <span className="office-action-hint">
                  Documentos en PDF, de 00:00 a 23:59. Lo presentado en un día no laborable cuenta
                  desde el primer día hábil siguiente
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </span>
              </span>
            </a>
          </li>
          <li>
            <div className="office-action" data-icon="phone">
              <span className="office-action-icon" aria-hidden="true">
                <Phone size={20} strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="office-action-label">Central telefónica</span>
                <a
                  href="tel:+5117170500"
                  className="office-action-link tabular-nums"
                  aria-label={`Llamar a la central telefónica, ${PHONE}`}
                >
                  {PHONE}
                </a>
                <span className="office-action-hint">Llama en el horario de atención</span>
                <CopyButton value={PHONE} label="Teléfono" />
              </span>
            </div>
          </li>
          <li>
            <div className="office-action" data-icon="mail">
              <span className="office-action-icon" aria-hidden="true">
                <Mail size={20} strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="office-action-label">Correo de mesa de partes</span>
                <a
                  href={`mailto:${DESK_EMAIL}`}
                  className="office-action-link"
                  aria-label={`Escribir al correo de mesa de partes, ${DESK_EMAIL}`}
                >
                  <EmailBreaks email={DESK_EMAIL} />
                </a>
                <span className="office-action-hint">Para consultas sobre un expediente</span>
                <CopyButton value={DESK_EMAIL} label="Correo" />
              </span>
            </div>
          </li>
        </ul>
        <p className="text-ink-muted mt-6 text-xs leading-relaxed">
          Fuente: fichas del TUPA 2024 (Ordenanza 505-2024/MDC), sección «Sedes y horarios de
          atención». Direcciones y mesa de partes virtual:{' '}
          <a
            href={OFFICES_ADDRESS_SOURCE}
            target="_blank"
            rel="noreferrer noopener"
            className="underline underline-offset-2"
          >
            portal de la Municipalidad
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
          . Los horarios pueden cambiar; confirma antes de ir. «Abierto ahora» usa la hora de tu
          dispositivo y no contempla feriados.
        </p>
      </div>
    </SiteLayout>
  )
}

const STEPS: readonly { title: string; text: string; Art: typeof AskStepArt }[] = [
  {
    title: 'Pregunta con tus palabras',
    text: 'Menciona el trámite y tu caso: «¿Qué necesito para una licencia de funcionamiento de una bodega?». Si no sabes el nombre exacto, describe lo que quieres hacer.',
    Art: AskStepArt,
  },
  {
    title: 'Revisa las fuentes',
    text: 'Debajo de cada respuesta aparecen los documentos usados, con su página y su vigencia. Ábrelos si un monto o un plazo es importante para ti.',
    Art: SourcesStepArt,
  },
  {
    title: 'Confirma y presenta en la Municipalidad',
    text: 'El asistente orienta, pero el trámite se presenta en la mesa de partes (en persona o virtual). Ahí te confirmarán el monto vigente.',
    Art: PresentStepArt,
  },
]

export function HowToPage() {
  return (
    <SiteLayout current="how-to">
      <PageBanner
        title="Cómo usar el asistente"
        lead="Tres pasos para obtener una respuesta en la que puedas confiar. Sin cuenta y sin saber el nombre exacto del trámite."
        crumbs={[{ label: 'Cómo usar' }]}
        photo="/fotos/lomas-de-zapallal.jpg"
      />
      {/* El recorrido de la portada vive aquí: la cámara viaja por el pueblo mientras se baja. */}
      <HowItWorksTour />
      <div className={cx(CONTAINER, '[--site-max:56rem]')}>
        <h2 className="mt-14 mb-4 text-2xl font-semibold tracking-tight">
          Los tres pasos, en detalle
        </h2>
        <ol className="grid gap-3.5">
          {STEPS.map(({ title, text, Art }, index) => (
            <li
              key={title}
              className={cx(CARD, 'grid items-center gap-5 p-5 sm:grid-cols-[8rem_1fr]')}
            >
              <Art className="h-20 w-32" />
              <div>
                <h2 className="flex items-center gap-2.5 text-lg font-semibold">
                  <span className="bg-brand-soft text-brand grid size-6 place-items-center rounded-full text-sm">
                    {index + 1}
                  </span>
                  {title}
                </h2>
                <p className="text-ink-muted mt-1 leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <section aria-labelledby="limites" className="bg-sunken rounded-panel mt-6 p-5">
          <h2 id="limites" className="font-semibold">
            Lo que el asistente no hace
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>No presenta trámites ni recibe documentos.</li>
            <li>No consulta tu expediente, tus deudas ni tus pagos.</li>
            <li>
              No reemplaza la orientación oficial: si algo no está en sus documentos, te lo dirá en
              lugar de adivinar.
            </li>
          </ul>
        </section>
      </div>
    </SiteLayout>
  )
}

const VALIDITY: readonly { label: string; icon: ReactNode; tone: string; text: string }[] = [
  {
    label: 'Vigente',
    icon: <Check size={14} strokeWidth={2} />,
    tone: 'bg-ok-soft text-ok',
    text: 'La norma está en vigor y se comprobó con una fuente oficial.',
  },
  {
    label: 'Vigencia no verificada',
    icon: <CircleAlert size={14} strokeWidth={2} />,
    tone: 'bg-warn-soft text-warn',
    text: 'El documento es oficial, pero aún no se confirmó si sigue en vigor (por ejemplo, falta su ratificación o publicación). Úsalo como orientación.',
  },
  {
    label: 'Desplazada por una norma posterior',
    icon: <MoveRight size={14} strokeWidth={2} />,
    tone: 'bg-sky-soft text-sky',
    text: 'Una norma más reciente cambió parte de su contenido. El asistente prioriza la más reciente.',
  },
  {
    label: 'Derogada',
    icon: <Ban size={14} strokeWidth={2} />,
    tone: 'bg-danger-soft text-danger',
    text: 'Ya no está en vigor. El asistente no la usa para responder.',
  },
]

/** Icono del estado: salta una vez (escala y giro) cuando la lista entra en pantalla. */
function StatusIcon({ icon, index, shown }: { icon: ReactNode; index: number; shown: boolean }) {
  const reduce = useReducedMotion()
  if (reduce) return <span aria-hidden="true">{icon}</span>
  return (
    <m.span
      aria-hidden="true"
      className="inline-flex"
      initial={{ scale: 0, rotate: -90 }}
      animate={shown ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -90 }}
      transition={{
        delay: 0.3 + index * 0.07,
        scale: { type: 'spring', stiffness: 420, damping: 13 },
        rotate: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      {icon}
    </m.span>
  )
}

export function ValidityPage() {
  const { ref: listRef, inView: listShown } = useInViewport<HTMLDListElement>({ once: true })
  return (
    <SiteLayout current="validity">
      <div className={cx(CONTAINER, '[--site-max:56rem]')}>
        <PageHeading
          title={<RiseWords text="¿Qué significa la vigencia de una fuente?" />}
          lead="Las normas municipales cambian. Cada fuente muestra su estado para que sepas cuánto confiar en ella."
        />
        <dl ref={listRef} className="grid gap-2.5">
          {VALIDITY.map(({ label, icon, tone, text }, index) => (
            <div
              key={label}
              className={cx(CARD, 'grid gap-2 px-4 py-3.5 sm:grid-cols-[15rem_1fr] sm:gap-4')}
            >
              <dt>
                <span
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium',
                    tone,
                  )}
                >
                  <StatusIcon icon={icon} index={index} shown={listShown} />
                  {label}
                </span>
              </dt>
              <dd className="text-ink-muted">{text}</dd>
            </div>
          ))}
        </dl>
        <ValidityTimeline />
      </div>
    </SiteLayout>
  )
}
