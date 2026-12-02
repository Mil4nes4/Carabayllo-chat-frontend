import { useCallback, useEffect, useRef } from 'react'

import { motionAllowed } from './environment'

const COVER_MS = 210
const RETIRE_MS = 260
/** Si la conversación tarda más que esto en cargar, el telón se retira igual (con su esqueleto). */
const MAX_WAIT_MS = 4000

/** Espera a que React pinte el contenido nuevo (dos cuadros). */
const nextPaint = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve()
      })
    })
  })

const EASE_COVER = 'cubic-bezier(.7,0,.25,1)'
const EASE_RETIRE = 'cubic-bezier(.65,0,.35,1)'

/**
 * Telón de cerros solo sobre el panel de la conversación (la barra lateral y la cabecera quedan
 * quietas): sube o baja hasta cubrir el panel mientras lo anterior se achica bajo un velo, hace el
 * cambio, espera a que cargue y se retira. Dura cerca de 470 ms; si se pide otro cambio en medio,
 * el anterior se cancela (no se encolan). Con movimiento reducido, el cambio es instantáneo.
 */
export function usePanelCurtain() {
  const curtainRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const runRef = useRef(0)
  const animationsRef = useRef<Animation[]>([])

  const stop = useCallback(() => {
    animationsRef.current.forEach((animation) => {
      animation.cancel()
    })
    animationsRef.current = []
    const curtain = curtainRef.current
    if (curtain) delete curtain.dataset.on
  }, [])

  useEffect(() => stop, [stop])

  /** Deja el final del historial a la vista y lleva el foco al último mensaje. */
  const settle = useCallback(() => {
    const log = contentRef.current?.querySelector<HTMLElement>('[role="log"]')
    if (!log) return
    log.scrollTop = log.scrollHeight
    const last = log.firstElementChild?.lastElementChild
    if (last instanceof HTMLElement) {
      if (!last.hasAttribute('tabindex')) last.tabIndex = -1
      last.focus({ preventScroll: true })
    }
  }, [])

  const play = useCallback(
    (rise: boolean, change: () => unknown) => {
      const run = ++runRef.current
      stop()
      const curtain = curtainRef.current
      const content = contentRef.current
      if (!curtain || !content || !motionAllowed() || typeof curtain.animate !== 'function') {
        void Promise.resolve(change())
          .then(nextPaint)
          .finally(() => {
            if (run === runRef.current) settle()
          })
        return
      }

      const from = rise ? 'translateY(100%)' : 'translateY(-100%)'
      const to = rise ? 'translateY(-100%)' : 'translateY(100%)'
      curtain.dataset.on = 'true'
      curtain.dataset.rise = String(rise)
      const cover = curtain.animate([{ transform: from }, { transform: 'none' }], {
        duration: COVER_MS,
        easing: EASE_COVER,
        fill: 'both',
      })
      const veil = content.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'scale(0.96)', opacity: 0.4 },
        ],
        { duration: COVER_MS, easing: EASE_COVER, fill: 'both' },
      )
      animationsRef.current = [cover, veil]

      const waitFor = (loading: unknown) =>
        Promise.race([
          Promise.resolve(loading),
          new Promise((resolve) => window.setTimeout(resolve, MAX_WAIT_MS)),
        ]).then(nextPaint)

      cover.finished
        .then(() => {
          if (run !== runRef.current) return
          veil.cancel()
          return waitFor(change())
        })
        .then(() => {
          if (run !== runRef.current) return
          settle()
          const retire = curtain.animate([{ transform: 'none' }, { transform: to }], {
            duration: RETIRE_MS,
            easing: EASE_RETIRE,
            fill: 'both',
          })
          const reveal = content.animate(
            [
              { transform: rise ? 'translateY(18px)' : 'translateY(-18px)', opacity: 0.6 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: RETIRE_MS, easing: EASE_RETIRE },
          )
          animationsRef.current = [retire, reveal]
          return retire.finished
        })
        .then(
          () => {
            if (run === runRef.current) stop()
          },
          () => {
            // Cancelado por un cambio más reciente: ese se encarga de todo.
          },
        )
    },
    [settle, stop],
  )

  return { curtainRef, contentRef, play }
}
