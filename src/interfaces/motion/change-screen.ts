import { flushSync } from 'react-dom'

import type { Route } from '@/interfaces/routing/routes'

import { finishCurtain, playCurtain } from './curtain-store'
import { canAnimate, prefersReducedMotion, supportsViewTransitions } from './environment'
import {
  chooseTransition,
  clipAnimation,
  coveringRadius,
  transitionDirection,
  type ClipKind,
  type Point,
  type Rect,
} from './screen-transition'

/*
 * Ejecuta los cambios de pantalla con la API View Transitions: el cambio de ruta ocurre dentro
 * de `document.startViewTransition` (con `flushSync` para que React pinte a tiempo) y luego se
 * recortan las capturas `::view-transition-old/new(root)` con la Web Animations API.
 *
 * Atributos que leen estas funciones en el DOM:
 * - `data-vt-expand="expand|dossier"` en la tarjeta o fila desde la que crece la pantalla nueva;
 * - `data-vt-share="nombre"` dentro de esa tarjeta o fila, y `data-vt-share-target="nombre"` en la
 *   pantalla de destino: el elemento viaja de uno a otro (por ejemplo, el nombre del trámite);
 * - `data-vt-item="clave"` en cada fila de una lista que cambia con un filtro;
 * - `data-screen` en el contenedor de cada pantalla (para la alternativa sin la API).
 */

export interface ScreenChange {
  readonly from: Route
  readonly to: Route
  readonly fromHref: string
  readonly toHref: string
  /** Elemento pulsado (enlace, tarjeta, fila o formulario). */
  readonly origin?: Element | null | undefined
  /** Cambio dentro de una lista (filtro del catálogo). */
  readonly list?: boolean | undefined
  /** Pregunta escrita en la portada: se muestra en el telón. */
  readonly quote?: string | undefined
}

/* ---------- Punto del último clic ---------- */

let lastPointer: (Point & { readonly time: number }) | undefined

function rememberPointer(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null
  const control = target?.closest('a, button, label, [tabindex]')
  // Con el teclado (Enter o Espacio) el clic no tiene coordenadas: se usa el centro del control.
  if (event.detail === 0 && control) {
    const r = control.getBoundingClientRect()
    lastPointer = { x: r.left + r.width / 2, y: r.top + r.height / 2, time: performance.now() }
  } else {
    lastPointer = { x: event.clientX, y: event.clientY, time: performance.now() }
  }
}

let listening = false

/** Escucha los clics para saber desde dónde abrir el círculo. Se instala una sola vez. */
export function trackPointer() {
  if (listening) return
  listening = true
  document.addEventListener('click', rememberPointer, true)
}

function recentPointer(): Point | undefined {
  return lastPointer && performance.now() - lastPointer.time < 1500 ? lastPointer : undefined
}

function centerOf(element: Element | null | undefined): Point | undefined {
  if (!element) return undefined
  const r = element.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

/* ---------- Utilidades ---------- */

function inView(element: Element | null | undefined): element is Element {
  if (!element?.getClientRects().length) return false
  const r = element.getBoundingClientRect()
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight
}

function rectOf(element: Element): Rect {
  const { top, right, bottom, left } = element.getBoundingClientRect()
  return { top, right, bottom, left }
}

const named = new Set<HTMLElement | SVGElement>()

function nameElement(element: Element, name: string) {
  if (!(element instanceof HTMLElement || element instanceof SVGElement)) return
  element.style.viewTransitionName = name
  named.add(element)
}

function clearNames() {
  named.forEach((element) => {
    element.style.viewTransitionName = ''
  })
  named.clear()
}

/** Tarjeta o fila (con `data-vt-expand`) que enlaza a la dirección dada. */
function expandableLinkTo(href: string): Element | undefined {
  return Array.from(document.querySelectorAll('[data-vt-expand]')).find(
    (element) => element.getAttribute('href') === href,
  )
}

// Origen de cada pantalla abierta: al volver, el círculo se cierra hacia ese punto.
const originByHref = new Map<string, Point>()

const html = () => document.documentElement

let running: ViewTransition | undefined

function stopRunning() {
  running?.skipTransition()
  running = undefined
}

function animateSnapshots(kind: ClipKind, geometry: Parameters<typeof clipAnimation>[1]) {
  const spec = clipAnimation(kind, geometry)
  const root = html()
  const options = (easing: string, pseudoElement: string): KeyframeAnimationOptions => ({
    duration: spec.duration,
    easing,
    fill: 'both',
    pseudoElement,
  })
  return [
    root.animate(spec.next, options(spec.easing, '::view-transition-new(root)')),
    root.animate(spec.previous, options(spec.previousEasing, '::view-transition-old(root)')),
  ]
}

/* ---------- Cambio de pantalla ---------- */

/**
 * Hace el cambio de pantalla `commit` con la transición que corresponda. Con movimiento
 * reducido, o si el navegador no sabe animar, el cambio es directo.
 */
export function changeScreen(change: ScreenChange, commit: () => void) {
  finishCurtain()
  const expandFrom = change.origin?.closest('[data-vt-expand]')
  const expandKind = expandFrom?.getAttribute('data-vt-expand')
  const transition = chooseTransition({
    from: change.from,
    to: change.to,
    reducedMotion: prefersReducedMotion(),
    canAnimate: canAnimate(),
    viewTransitions: supportsViewTransitions(),
    list: change.list,
    expandFrom: expandKind === 'expand' || expandKind === 'dossier' ? expandKind : undefined,
  })

  switch (transition.kind) {
    case 'none':
      stopRunning()
      commit()
      return
    case 'curtain':
      stopRunning()
      playCurtain(curtainText(transition.rise, change.quote), () => {
        flushSync(commit)
      })
      return
    case 'list':
      changeList(() => {
        flushSync(commit)
      })
      return
    case 'fallback':
      flushSync(commit)
      playFallback(recentPointer() ?? centerOf(change.origin))
      return
    case 'clip':
      runClip(change, commit, transition.clip, transition.side, expandFrom)
  }
}

function curtainText(rise: boolean, quote: string | undefined) {
  if (rise && quote) {
    return { rise, title: 'Buscando en los documentos', text: `«${quote}»` }
  }
  return rise
    ? {
        rise,
        title: 'Asistente de trámites',
        text: 'Pregunta con tus palabras. Cada respuesta indica de qué documento sale.',
      }
    : {
        rise,
        title: 'Trámites municipales',
        text: 'Catálogo, sedes y horarios, y guías del TUPA 2024.',
      }
}

function runClip(
  change: ScreenChange,
  commit: () => void,
  initial: ClipKind,
  side: 1 | -1,
  expandFrom: Element | null | undefined,
) {
  stopRunning()
  clearNames()
  const back = transitionDirection(change.from, change.to) === 'back'
  let point = recentPointer() ?? centerOf(change.origin)
  if (!back && point) originByHref.set(change.toHref, point)
  if (back) point = originByHref.get(change.fromHref) ?? point

  let clip = initial
  let rect: Rect | undefined
  if (clip === 'expand' || clip === 'dossier') {
    if (inView(expandFrom)) rect = rectOf(expandFrom)
    else clip = 'iris'
  }

  // Elementos que viajan de una pantalla a otra (por ejemplo, el nombre del trámite).
  const shared = new Set<string>()
  if (!back && expandFrom) {
    expandFrom.querySelectorAll('[data-vt-share]').forEach((element) => {
      const name = element.getAttribute('data-vt-share')
      if (name && inView(element)) {
        nameElement(element, name)
        shared.add(name)
      }
    })
  }
  if (back) {
    document.querySelectorAll('[data-vt-share-target]').forEach((element) => {
      const name = element.getAttribute('data-vt-share-target')
      if (name && inView(element)) {
        nameElement(element, name)
        shared.add(name)
      }
    })
  }

  const root = html()
  root.dataset.vt = clip
  root.classList.add('vt-screen')

  const transition = document.startViewTransition(() => {
    flushSync(commit)
    const sharedNames = new Set(shared)
    clearNames()
    if (!back) {
      sharedNames.forEach((name) => {
        const target = document.querySelector(`[data-vt-share-target="${name}"]`)
        if (inView(target)) nameElement(target, name)
      })
    } else {
      // ¿Está a la vista la fila o tarjeta desde la que se abrió? Entonces se pliega dentro de ella.
      const container = expandableLinkTo(change.fromHref)
      if (inView(container)) {
        rect = rectOf(container)
        clip = 'fold'
        root.dataset.vt = clip
        container.querySelectorAll('[data-vt-share]').forEach((element) => {
          const name = element.getAttribute('data-vt-share')
          if (name && sharedNames.has(name) && inView(element)) nameElement(element, name)
        })
      }
    }
    if (clip === 'iris-close' || clip === 'fold') root.classList.add('vt-old-on-top')
  })
  running = transition

  let mine: Animation[] = []
  transition.ready
    .then(() => {
      mine = animateSnapshots(clip, {
        width: window.innerWidth,
        height: window.innerHeight,
        point,
        rect,
        side,
      })
    })
    .catch(() => {
      // La transición se omitió (otro cambio la interrumpió): no hay nada que animar.
    })
  void transition.finished.finally(() => {
    // Las animaciones con `fill: both` sobre los pseudoelementos se cancelan al terminar; si no,
    // contaminan la transición siguiente.
    mine.forEach((animation) => {
      animation.cancel()
    })
    if (running !== transition) return
    running = undefined
    delete root.dataset.vt
    root.classList.remove('vt-screen', 'vt-old-on-top')
    clearNames()
  })
}

/* ---------- Cambios dentro de una lista ---------- */

function nameListItems() {
  const seen = new Set<string>()
  document.querySelectorAll('[data-vt-item]').forEach((element) => {
    const key = `vt-item-${(element.getAttribute('data-vt-item') ?? '').replace(/[^\w-]/g, '_')}`
    if (!seen.has(key) && inView(element)) {
      seen.add(key)
      nameElement(element, key)
    }
  })
}

/** Filtro u orden de una lista: cada fila viaja a su nuevo lugar, las que salen se encogen. */
export function changeList(update: () => void) {
  if (!supportsViewTransitions() || prefersReducedMotion() || running) {
    update()
    return
  }
  const root = html()
  clearNames()
  root.dataset.vt = 'list'
  nameListItems()
  const transition = document.startViewTransition(() => {
    clearNames()
    update()
    nameListItems()
  })
  running = transition
  transition.ready.catch(() => undefined)
  void transition.finished.finally(() => {
    if (running !== transition) return
    running = undefined
    delete root.dataset.vt
    clearNames()
  })
}

/* ---------- Modo claro u oscuro ---------- */

/** Cambia el tema con un círculo que se abre desde el botón pulsado. */
export function changeTheme(apply: () => void, button: Element | null) {
  if (!supportsViewTransitions() || prefersReducedMotion() || !canAnimate() || running) {
    apply()
    return
  }
  const center = centerOf(button) ?? { x: window.innerWidth / 2, y: 0 }
  const radius = coveringRadius(center, window.innerWidth, window.innerHeight)
  const root = html()
  root.classList.add('vt-theme')
  const transition = document.startViewTransition(apply)
  running = transition
  let circle: Animation | undefined
  transition.ready
    .then(() => {
      const at = `${center.x.toFixed(1)}px ${center.y.toFixed(1)}px`
      circle = root.animate(
        { clipPath: [`circle(0px at ${at})`, `circle(${radius.toFixed(1)}px at ${at})`] },
        {
          duration: 760,
          easing: 'cubic-bezier(.65,0,.25,1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => undefined)
  void transition.finished.finally(() => {
    circle?.cancel()
    root.classList.remove('vt-theme')
    if (running === transition) running = undefined
  })
}

/* ---------- Sin la API View Transitions ---------- */

let fallbackTimer: number | undefined

/** La pantalla nueva se abre en círculo con una animación de CSS (`.vt-fallback`). */
function playFallback(point: Point | undefined) {
  const root = html()
  const p = point ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  root.style.setProperty('--vt-x', `${p.x.toFixed(1)}px`)
  root.style.setProperty('--vt-y', `${p.y.toFixed(1)}px`)
  root.style.setProperty(
    '--vt-r',
    `${coveringRadius(p, window.innerWidth, window.innerHeight).toFixed(1)}px`,
  )
  root.classList.remove('vt-fallback')
  root.getBoundingClientRect() // reinicia la animación
  root.classList.add('vt-fallback')
  window.clearTimeout(fallbackTimer)
  fallbackTimer = window.setTimeout(() => {
    root.classList.remove('vt-fallback')
  }, 700)
}
