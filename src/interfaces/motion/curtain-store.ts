import { useSyncExternalStore } from 'react'

import { motionAllowed } from './environment'

/*
 * Telón de marca: cubre la pantalla al pasar del sitio al asistente (o al revés) mientras se
 * dibuja el horizonte de casitas. El componente `Curtain` se registra aquí; quien navega solo
 * llama a `playCurtain`. Si no hay telón montado, el cambio se hace directo.
 */

export interface CurtainOptions {
  /** Sube desde abajo (hacia el asistente) o baja desde arriba (hacia el sitio). */
  readonly rise: boolean
  readonly title: string
  readonly text: string
  /** El telón ya cubre la página (presentación al abrirla): solo se dibuja y se retira. */
  readonly covered?: boolean | undefined
  /** Se llama cuando el telón empieza a retirarse. */
  readonly onRetire?: (() => void) | undefined
}

export interface CurtainController {
  play(options: CurtainOptions, update: () => void): void
  /** Termina de inmediato el telón en curso (hace el cambio pendiente y lo oculta). */
  finish(): void
}

let controller: CurtainController | undefined

export function registerCurtain(next: CurtainController): () => void {
  controller = next
  return () => {
    if (controller === next) controller = undefined
  }
}

export function playCurtain(options: CurtainOptions, update: () => void) {
  if (!controller) {
    update()
    return
  }
  setCovering(true)
  controller.play(
    {
      ...options,
      onRetire: () => {
        setCovering(false)
        options.onRetire?.()
      },
    },
    update,
  )
}

export function finishCurtain() {
  controller?.finish()
}

/* ---------- Presentación al abrir la página ---------- */

let introPending: boolean | undefined
const listeners = new Set<() => void>()

/** La presentación se omite con movimiento reducido y con `?sinintro` en la dirección. */
export function shouldPlayIntro(search = window.location.search): boolean {
  return motionAllowed() && !new URLSearchParams(search).has('sinintro')
}

/** ¿Falta que termine la presentación de entrada? Se decide una sola vez por carga. */
export function introWillPlay(): boolean {
  introPending ??= shouldPlayIntro()
  return introPending
}

export function markIntroDone() {
  if (introPending === false) return
  introPending = false
  listeners.forEach((listener) => {
    listener()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Verdadero cuando la presentación ya se retiró (o nunca se mostró). */
export function useIntroDone(): boolean {
  return useSyncExternalStore(subscribe, () => !introWillPlay())
}

/* ---------- Telón en curso ---------- */

let covering = false
const coveringListeners = new Set<() => void>()

function setCovering(next: boolean) {
  if (covering === next) return
  covering = next
  coveringListeners.forEach((listener) => {
    listener()
  })
}

function subscribeCovering(listener: () => void) {
  coveringListeners.add(listener)
  return () => {
    coveringListeners.delete(listener)
  }
}

/**
 * Verdadero mientras un telón de cambio de pantalla tapa la página. Sirve para que una entrada
 * animada (por ejemplo, el collage del asistente) empiece cuando el telón ya se está retirando.
 */
export function useCurtainCovering(): boolean {
  return useSyncExternalStore(
    subscribeCovering,
    () => covering,
    () => false,
  )
}
