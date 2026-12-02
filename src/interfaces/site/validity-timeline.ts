import type { ValidityStatus } from '@/domain'

/**
 * Línea de tiempo de la página «Vigencia de las normas»: el TUPA de 2024, la Ordenanza 530 y la
 * 535. Aquí vive la lógica sin React: qué se ve en cada paso, cómo avanza la reproducción y
 * cuándo termina. Los textos salen de la página real (TUPA 2024, Ord. 505-2024/MDC, 530 y 535).
 */

export interface TimelineStep {
  /** Texto del botón del paso. */
  readonly label: string
  /** Valor que lee un lector de pantalla en el control deslizante. */
  readonly valueText: string
  /** Inicio en negrita de la leyenda. */
  readonly lead: string
  /** Resto de la leyenda. */
  readonly text: string
}

export const TIMELINE_STEPS: readonly TimelineStep[] = [
  {
    label: '2024',
    valueText: '2024: se publica el TUPA',
    lead: '2024.',
    text: ' Se publica el TUPA (Ordenanza 505-2024/MDC). Es la base de las fichas de este sitio.',
  },
  {
    label: 'Abril 2026',
    valueText: 'Abril de 2026: llega la Ordenanza 530',
    lead: 'Abril de 2026.',
    text: ' Llega la Ordenanza 530. Mientras no se compruebe su ratificación y publicación, aparece como «Vigencia no verificada».',
  },
  {
    label: 'Julio 2026',
    valueText: 'Julio de 2026: la Ordenanza 535 deja sin efecto la 530, por verificar',
    lead: 'Julio de 2026.',
    text: ' La Ordenanza 535 modifica el TUPA y deja sin efecto la 530, pero su vigencia depende de la ratificación y publicación. Mientras eso no se compruebe, ambas aparecen como «Vigencia no verificada».',
  },
  {
    label: 'Cuando se confirme',
    valueText: 'Cuando se confirme, aún no ocurre: la 530 pasa a derogada',
    lead: 'Cuando se confirme',
    text: ' (aún no ocurre): la 530 pasará a «Derogada» y el asistente dejará de usarla para responder.',
  },
]

export const LAST_STEP = TIMELINE_STEPS.length - 1

/** Tiempo entre pasos al reproducir, y espera antes de la reproducción automática (ms). */
export const PLAY_INTERVAL = 2600
export const AUTOPLAY_DELAY = 700

export type TimelineDocId = 'tupa' | 'o530' | 'o535'
type DocStatus = Extract<ValidityStatus, 'vigente' | 'no_verificado' | 'derogada'>

export interface TimelineDoc {
  readonly visible: boolean
  /** Atenuado y tachado: ya no está en vigor. */
  readonly struck: boolean
  readonly status: DocStatus
}

export interface TimelineScene {
  /** Avance de la línea de abajo, de 0 a 1 (llega a la marca del paso). */
  readonly progress: number
  readonly docs: Readonly<Record<TimelineDocId, TimelineDoc>>
  /** Guion que une el TUPA con la 530. */
  readonly link: boolean
  /** Flecha «deja sin efecto» de la 535 a la 530. */
  readonly arrow: boolean
  /** La frase de la flecha solo se muestra en su paso (después lo dice el estado). */
  readonly arrowText: boolean
}

// Marcas de 2024, abril y julio sobre la línea (x = 120, 330 y 540 de 30 a 610).
const PROGRESS = [0.155, 0.517, 0.879, 1] as const

/** Ajusta cualquier número a un paso válido. */
export function clampStep(step: number): number {
  if (!Number.isFinite(step)) return 0
  return Math.min(LAST_STEP, Math.max(0, Math.round(step)))
}

/** Qué se ve en cada paso. */
export function timelineScene(rawStep: number): TimelineScene {
  const step = clampStep(rawStep)
  const confirmed = step >= 3
  return {
    progress: PROGRESS[step] ?? 1,
    docs: {
      tupa: { visible: true, struck: false, status: 'vigente' },
      o530: {
        visible: step >= 1,
        struck: confirmed,
        status: confirmed ? 'derogada' : 'no_verificado',
      },
      o535: { visible: step >= 2, struck: false, status: confirmed ? 'vigente' : 'no_verificado' },
    },
    link: step >= 1,
    arrow: step >= 2,
    arrowText: step === 2,
  }
}

export const DOC_STATUS_TEXT: Readonly<Record<DocStatus, string>> = {
  vigente: 'vigente',
  no_verificado: 'no verificada',
  derogada: 'derogada',
}

const DOC_NAMES: Readonly<Record<TimelineDocId, string>> = {
  tupa: 'TUPA 2024',
  o530: 'Ordenanza 530',
  o535: 'Ordenanza 535',
}

/** Descripción del dibujo en el paso, para lectores de pantalla. */
export function sceneDescription(rawStep: number): string {
  const scene = timelineScene(rawStep)
  const docs = (Object.keys(DOC_NAMES) as TimelineDocId[])
    .filter((id) => scene.docs[id].visible)
    .map((id) => `${DOC_NAMES[id]}: ${DOC_STATUS_TEXT[scene.docs[id].status]}`)
  const arrow = scene.arrow
    ? scene.docs.o530.struck
      ? ' La 535 dejó sin efecto la 530.'
      : ' La 535 deja sin efecto la 530 (por verificar).'
    : ''
  return `Línea de tiempo. ${docs.join('. ')}.${arrow}`
}

/* ---------- Reproducción ---------- */

export interface TimelineState {
  readonly step: number
  readonly playing: boolean
  /** La persona ya movió algo (o ya se reprodujo sola): no se vuelve a reproducir sola. */
  readonly settled: boolean
}

export type TimelineAction =
  | { readonly type: 'select'; readonly step: number }
  | { readonly type: 'toggle' }
  | { readonly type: 'tick' }
  | { readonly type: 'autoplay' }

/** Estado inicial: con movimiento empieza en 2024; sin movimiento, directo en el paso final. */
export function initialTimeline(motion: boolean): TimelineState {
  return motion
    ? { step: 0, playing: false, settled: false }
    : { step: LAST_STEP, playing: false, settled: true }
}

export function timelineReducer(state: TimelineState, action: TimelineAction): TimelineState {
  switch (action.type) {
    case 'select':
      return { step: clampStep(action.step), playing: false, settled: true }
    case 'toggle':
      if (state.playing) return { ...state, playing: false, settled: true }
      // Desde el final, vuelve a empezar.
      return {
        step: state.step >= LAST_STEP ? 0 : state.step,
        playing: true,
        settled: true,
      }
    case 'tick': {
      if (!state.playing) return state
      const step = Math.min(LAST_STEP, state.step + 1)
      return { ...state, step, playing: step < LAST_STEP }
    }
    case 'autoplay':
      if (state.settled || state.playing) return state
      return { step: 0, playing: true, settled: true }
  }
}
