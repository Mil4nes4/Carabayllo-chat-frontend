import type { Route } from '@/interfaces/routing/routes'

/*
 * Lógica de las transiciones entre pantallas, sin tocar el DOM: qué animación corresponde a cada
 * cambio y con qué recortes. La parte que anima vive en `change-screen.ts`.
 */

export type RouteName = Route['name']

/** Capa de la pantalla: el sitio público o el asistente (el chat). */
export type ScreenLayer = 'site' | 'assistant'

export type Direction = 'forward' | 'back' | 'lateral'

/**
 * Recortes de la pantalla nueva:
 * - `iris`: círculo que se abre desde el punto del clic (la vieja se hunde);
 * - `iris-close`: al volver, la pantalla actual se cierra en círculo hacia su origen;
 * - `expand`: la pantalla nueva crece desde la tarjeta que se pulsó;
 * - `dossier`: «expediente», se despliega desde la fila, primero hacia abajo y luego a lo ancho;
 * - `fold`: al volver, la pantalla se pliega dentro de su fila o tarjeta de origen;
 * - `wedge`: cuña diagonal entre secciones del mismo nivel.
 */
export type ClipKind = 'iris' | 'iris-close' | 'expand' | 'dossier' | 'fold' | 'wedge'

export type ScreenTransition =
  | { readonly kind: 'none' }
  | { readonly kind: 'curtain'; readonly rise: boolean }
  | { readonly kind: 'list' }
  | { readonly kind: 'fallback' }
  | { readonly kind: 'clip'; readonly clip: ClipKind; readonly side: 1 | -1 }

// Profundidad de cada pantalla: decide si el cambio va hacia adelante, hacia atrás o al lado.
const LEVEL: Record<RouteName, number> = {
  home: 0,
  chat: 1,
  catalog: 1,
  offices: 1,
  'how-to': 1,
  validity: 1,
  sources: 1,
  quality: 1,
  procedure: 2,
  'not-found': 2,
}

// Orden del menú: la cuña entra por la derecha si se avanza en esta lista y por la izquierda si no.
const ORDER: readonly RouteName[] = [
  'home',
  'chat',
  'catalog',
  'offices',
  'how-to',
  'validity',
  'sources',
  'quality',
  'procedure',
  'not-found',
]

export function screenLayer(route: Route): ScreenLayer {
  return route.name === 'chat' ? 'assistant' : 'site'
}

export function transitionDirection(from: Route, to: Route): Direction {
  const a = LEVEL[from.name]
  const b = LEVEL[to.name]
  return b > a ? 'forward' : b < a ? 'back' : 'lateral'
}

export function wedgeSide(from: Route, to: Route): 1 | -1 {
  return ORDER.indexOf(to.name) >= ORDER.indexOf(from.name) ? 1 : -1
}

export interface TransitionRequest {
  readonly from: Route
  readonly to: Route
  /** La persona pidió reducir el movimiento. */
  readonly reducedMotion: boolean
  /** El navegador sabe animar desde el script. */
  readonly canAnimate: boolean
  /** El navegador tiene `document.startViewTransition`. */
  readonly viewTransitions: boolean
  /** Cambio dentro de una lista (filtros del catálogo), no de pantalla. */
  readonly list?: boolean | undefined
  /** La tarjeta o fila pulsada pide crecer desde su rectángulo. */
  readonly expandFrom?: 'expand' | 'dossier' | undefined
}

/** Elige la transición de un cambio de ruta. Con movimiento reducido el cambio siempre es directo. */
export function chooseTransition(request: TransitionRequest): ScreenTransition {
  const { from, to } = request
  if (request.reducedMotion || !request.canAnimate) return { kind: 'none' }
  if (request.list) return request.viewTransitions ? { kind: 'list' } : { kind: 'none' }
  if (screenLayer(from) !== screenLayer(to)) {
    return { kind: 'curtain', rise: screenLayer(to) === 'assistant' }
  }
  if (!request.viewTransitions) return { kind: 'fallback' }

  const side = wedgeSide(from, to)
  switch (transitionDirection(from, to)) {
    case 'forward':
      return { kind: 'clip', clip: request.expandFrom ?? 'iris', side }
    case 'back':
      return { kind: 'clip', clip: 'iris-close', side }
    case 'lateral':
      return { kind: 'clip', clip: 'wedge', side }
  }
}

/* ---------- Geometría de los recortes ---------- */

export interface Point {
  readonly x: number
  readonly y: number
}

export interface Rect {
  readonly top: number
  readonly right: number
  readonly bottom: number
  readonly left: number
}

export interface ClipGeometry {
  /** Ancho y alto del área que se recorta (la ventana). */
  readonly width: number
  readonly height: number
  /** Punto de origen del círculo (el clic o el centro del control). */
  readonly point?: Point | undefined
  /** Rectángulo de la tarjeta o fila de origen. */
  readonly rect?: Rect | undefined
  readonly side?: 1 | -1 | undefined
}

export interface ClipAnimation {
  /** Fotogramas de la captura nueva y de la vieja. */
  readonly next: Keyframe[]
  readonly previous: Keyframe[]
  readonly duration: number
  readonly easing: string
  readonly previousEasing: string
  /** La captura vieja va encima (se cierra o se pliega sobre la nueva). */
  readonly previousOnTop: boolean
}

const px = (n: number) => `${n.toFixed(1)}px`

function insetOf(r: Rect, width: number, height: number, radius: number): string {
  const top = Math.max(0, r.top)
  const right = Math.max(0, width - r.right)
  const bottom = Math.max(0, height - r.bottom)
  const left = Math.max(0, r.left)
  return `inset(${px(top)} ${px(right)} ${px(bottom)} ${px(left)} round ${String(radius)}px)`
}

const FULL = 'inset(0px 0px 0px 0px round 0px)'

// La pantalla que queda detrás se hunde: se achica y se oscurece. Sin desenfoque: un blur sobre la
// captura de toda la ventana es caro en cada cuadro, y el brillo solo se compone en la GPU.
function sink(origin: string): Keyframe[] {
  return [
    { transform: 'none', filter: 'none', transformOrigin: origin },
    { transform: 'scale(.93)', filter: 'brightness(.72)', transformOrigin: origin },
  ]
}

function emerge(origin: string): Keyframe[] {
  return [
    { transform: 'scale(.94)', filter: 'brightness(.72)', transformOrigin: origin },
    { transform: 'none', filter: 'none', transformOrigin: origin },
  ]
}

/** Radio que cubre toda el área desde el punto dado. */
export function coveringRadius(point: Point, width: number, height: number): number {
  return Math.hypot(Math.max(point.x, width - point.x), Math.max(point.y, height - point.y))
}

/** Fotogramas de cada recorte, en coordenadas de la ventana. */
export function clipAnimation(kind: ClipKind, g: ClipGeometry): ClipAnimation {
  const { width, height } = g
  const p = g.point ?? { x: width / 2, y: height / 2 }
  const at = `${px(p.x)} ${px(p.y)}`
  const radius = coveringRadius(p, width, height)
  const r = g.rect
  const rectCenter = r ? `${px((r.left + r.right) / 2)} ${px((r.top + r.bottom) / 2)}` : at

  switch (kind) {
    case 'iris':
      return {
        next: [
          { clipPath: `circle(0px at ${at})` },
          { clipPath: `circle(${px(radius)} at ${at})` },
        ],
        previous: sink(at),
        duration: 720,
        easing: 'cubic-bezier(.65,0,.25,1)',
        previousEasing: 'cubic-bezier(.4,0,.2,1)',
        previousOnTop: false,
      }
    case 'iris-close':
      return {
        next: emerge(at),
        previous: [
          { clipPath: `circle(${px(radius)} at ${at})` },
          { clipPath: `circle(0px at ${at})` },
        ],
        duration: 640,
        easing: 'cubic-bezier(.2,0,0,1)',
        previousEasing: 'cubic-bezier(.65,0,.35,1)',
        previousOnTop: true,
      }
    case 'expand':
      if (!r) return clipAnimation('iris', g)
      return {
        next: [{ clipPath: insetOf(r, width, height, 14) }, { clipPath: FULL }],
        previous: sink(rectCenter),
        duration: 680,
        easing: 'cubic-bezier(.7,0,.2,1)',
        previousEasing: 'cubic-bezier(.4,0,.2,1)',
        previousOnTop: false,
      }
    case 'dossier':
      if (!r) return clipAnimation('iris', g)
      return {
        next: [
          { clipPath: insetOf(r, width, height, 12), offset: 0 },
          {
            clipPath: `inset(0px ${px(Math.max(0, width - r.right))} 0px ${px(Math.max(0, r.left))} round 10px)`,
            offset: 0.5,
          },
          { clipPath: FULL, offset: 1 },
        ],
        previous: sink(rectCenter),
        duration: 820,
        easing: 'cubic-bezier(.65,0,.3,1)',
        previousEasing: 'cubic-bezier(.4,0,.2,1)',
        previousOnTop: false,
      }
    case 'fold':
      if (!r) return clipAnimation('iris-close', g)
      return {
        next: emerge(rectCenter),
        previous: [
          { clipPath: FULL, opacity: 1, offset: 0 },
          { clipPath: insetOf(r, width, height, 12), opacity: 1, offset: 0.82 },
          { clipPath: insetOf(r, width, height, 12), opacity: 0, offset: 1 },
        ],
        duration: 640,
        easing: 'cubic-bezier(.2,0,0,1)',
        previousEasing: 'cubic-bezier(.65,0,.35,1)',
        previousOnTop: true,
      }
    case 'wedge': {
      // Cuña diagonal; detrás asoma el color de marca (fondo del par de capturas).
      const k = g.side ?? 1
      const band = 7
      const next = (x: number) =>
        k > 0
          ? `polygon(${String(x)}% 0%, 100% 0%, 100% 100%, ${String(x + 12)}% 100%)`
          : `polygon(0% 0%, ${String(x)}% 0%, ${String(x - 12)}% 100%, 0% 100%)`
      const previous = (x: number) =>
        k > 0
          ? `polygon(0% 0%, ${String(x)}% 0%, ${String(x + 12)}% 100%, 0% 100%)`
          : `polygon(${String(x)}% 0%, 100% 0%, 100% 100%, ${String(x - 12)}% 100%)`
      const [x0, xm, x1] = k > 0 ? [100, 44, -12] : [0, 56, 112]
      return {
        next: [{ clipPath: next(x0) }, { clipPath: next(xm) }, { clipPath: next(x1) }],
        previous: [
          { clipPath: previous(x0), transform: 'none' },
          { clipPath: previous(xm - k * band), transform: `translateX(${String(-k * 2)}%)` },
          { clipPath: previous(x1), transform: `translateX(${String(-k * 4)}%)` },
        ],
        duration: 640,
        easing: 'cubic-bezier(.7,0,.25,1)',
        previousEasing: 'cubic-bezier(.7,0,.25,1)',
        previousOnTop: false,
      }
    }
  }
}
