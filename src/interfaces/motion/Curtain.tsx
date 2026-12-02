import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { HousesBand } from '@/interfaces/illustrations/HousesBand'
import { markStrokeProgress } from '@/interfaces/illustrations/stroke-progress'

import {
  finishCurtain,
  introWillPlay,
  markIntroDone,
  registerCurtain,
  useIntroDone,
  type CurtainController,
  type CurtainOptions,
} from './curtain-store'

interface CurtainParts {
  readonly root: HTMLDivElement
  readonly copy: HTMLDivElement
  readonly title: HTMLParagraphElement
  readonly text: HTMLParagraphElement
}

const FULL = 'inset(0% 0% 0% 0%)'

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

function createController({ root, copy, title, text }: CurtainParts): CurtainController {
  let current: { finish(): void } | undefined

  // El horizonte se dibuja de izquierda a derecha mientras el telón cubre la pantalla.
  function draw() {
    const art = root.querySelector('svg')
    if (art) markStrokeProgress(art, 640)
    root.classList.remove('drawing')
    root.getBoundingClientRect() // reinicia la animación
    root.classList.add('drawing')
  }

  return {
    finish() {
      current?.finish()
    },
    play(options: CurtainOptions, update: () => void) {
      current?.finish()
      title.textContent = options.title
      text.textContent = options.text
      root.dataset.on = 'true'

      const direction = options.rise ? 1 : -1
      const cover = options.rise ? ['inset(100% 0% 0% 0%)', FULL] : ['inset(0% 0% 100% 0%)', FULL]
      const retire = options.rise ? [FULL, 'inset(0% 0% 100% 0%)'] : [FULL, 'inset(100% 0% 0% 0%)']
      const animations: Animation[] = []
      let changed = false
      let closed = false
      let retired = false

      const change = () => {
        if (changed) return
        changed = true
        update()
      }
      const startRetiring = () => {
        if (retired) return
        retired = true
        options.onRetire?.()
      }
      const close = () => {
        if (closed) return
        closed = true
        animations.forEach((animation) => {
          animation.cancel()
        })
        delete root.dataset.on
        root.classList.remove('drawing')
        root.style.clipPath = ''
        startRetiring()
        if (current === self) current = undefined
      }
      const self = {
        finish() {
          change()
          close()
        },
      }
      current = self

      const easeCover = 'cubic-bezier(.7,0,.25,1)'
      const easeRetire = 'cubic-bezier(.65,0,.35,1)'
      let covered: Promise<unknown>
      if (options.covered) {
        root.style.clipPath = FULL
        change()
        covered = wait(0)
      } else {
        const animation = root.animate(
          { clipPath: cover },
          { duration: 400, easing: easeCover, fill: 'both' },
        )
        animations.push(animation)
        covered = animation.finished
      }
      animations.push(
        copy.animate(
          [{ opacity: 0, transform: `translateY(${String(24 * direction)}px)` }, { opacity: 1 }],
          {
            duration: 460,
            delay: options.covered ? 80 : 160,
            easing: 'cubic-bezier(.2,.8,.2,1)',
            fill: 'both',
          },
        ),
      )
      draw()

      covered
        .then(() => {
          if (closed) return
          change()
          return wait(options.covered ? 700 : 330)
        })
        .then(() => {
          if (closed) return
          startRetiring()
          const art = root.querySelector('svg')
          const timing = { duration: 520, easing: easeRetire, fill: 'both' as const }
          const out = root.animate({ clipPath: retire }, timing)
          animations.push(out)
          if (art) {
            animations.push(
              art.animate(
                [{ transform: 'none' }, { transform: `translateY(${String(-60 * direction)}px)` }],
                timing,
              ),
            )
          }
          animations.push(
            copy.animate(
              [{ transform: 'none' }, { transform: `translateY(${String(-90 * direction)}px)` }],
              timing,
            ),
          )
          return out.finished
        })
        .then(close, close)
    },
  }
}

let introStarted = false

/**
 * Telón de marca entre el sitio y el asistente. También hace de presentación al abrir la
 * página: se omite con `?sinintro`, con el botón «Omitir presentación», con una tecla o con un
 * toque, y nunca aparece si se pidió reducir el movimiento.
 */
export function Curtain({ assistant }: { assistant: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLParagraphElement>(null)
  const text = useRef<HTMLParagraphElement>(null)
  const [intro] = useState(() => introWillPlay() && !introStarted)
  const [rise] = useState(assistant)
  const introDone = useIntroDone()

  // La presentación cubre la página desde el primer pintado.
  useLayoutEffect(() => {
    const element = root.current
    if (!intro || introStarted || !element) return
    element.dataset.on = 'true'
    element.style.clipPath = 'inset(0% 0% 0% 0%)'
  }, [intro])

  useEffect(() => {
    if (!root.current || !copy.current || !title.current || !text.current) return
    const controller = createController({
      root: root.current,
      copy: copy.current,
      title: title.current,
      text: text.current,
    })
    const unregister = registerCurtain(controller)
    if (intro && !introStarted) {
      introStarted = true
      controller.play(
        {
          rise,
          covered: true,
          title: 'Trámites municipales',
          text: 'Carabayllo · Asistente y catálogo del TUPA 2024',
          onRetire: markIntroDone,
        },
        () => undefined,
      )
    }
    return unregister
  }, [intro, rise])

  // Cualquier tecla omite la presentación.
  useEffect(() => {
    if (introDone) return
    window.addEventListener('keydown', finishCurtain)
    return () => {
      window.removeEventListener('keydown', finishCurtain)
    }
  }, [introDone])

  return (
    <>
      <div ref={root} className="curtain" aria-hidden="true" onPointerDown={finishCurtain}>
        <HousesBand draw={false} className="curtain-art" />
        <div ref={copy} className="curtain-copy">
          <span className="curtain-label">Municipalidad de Carabayllo</span>
          <p ref={title} className="curtain-title" />
          <p ref={text} className="curtain-text" />
        </div>
      </div>
      {!introDone && (
        <button type="button" className="curtain-skip" onClick={finishCurtain}>
          Omitir presentación
        </button>
      )}
    </>
  )
}
