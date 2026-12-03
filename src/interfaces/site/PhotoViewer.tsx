import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useId, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'

import { motionAllowed } from '@/interfaces/motion/environment'

import { flipTransform, photoCounter, wrapFocus, type GalleryPhoto } from './home-gallery'
import { Photo } from './Photo'
import { lockScroll } from './scroll-lock'

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)'

const ICON_BUTTON =
  'text-ink hover:bg-sunken inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors'

/**
 * Visor de fotos a pantalla completa. Crece desde la foto pulsada y vuelve a ella al cerrarse
 * (FLIP con la Web Animations API: solo `transform` y `opacity`; con movimiento reducido abre y
 * cierra sin animación). Flechas del teclado para pasar de foto, Esc para cerrar y el foco no
 * sale del visor. Mientras está abierto, el resto de la página queda inerte y sin scroll.
 */
export function PhotoViewer({
  photos,
  index,
  onStep,
  onClose,
  originOf,
}: {
  photos: readonly GalleryPhoto[]
  index: number
  onStep: (delta: 1 | -1) => void
  onClose: () => void
  /** Botón de la galería de la foto dada: desde y hacia él se anima el visor. */
  originOf: (index: number) => HTMLElement | undefined
}) {
  const dialog = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const figure = useRef<HTMLDivElement>(null)
  const closing = useRef(false)
  const direction = useRef<1 | -1>(1)
  const shownIndex = useRef(index)
  const titleId = useId()
  const descriptionId = useId()
  const photo = photos[index]

  // Al abrir: página inerte y sin scroll, foco en el visor y crecimiento desde la foto.
  useLayoutEffect(() => {
    const origin = originOf(shownIndex.current)
    const screen = origin?.closest('[data-screen]')
    const unlock = lockScroll()
    screen?.setAttribute('inert', '')
    dialog.current?.focus({ preventScroll: true })
    const box = panel.current
    if (box && origin && motionAllowed()) {
      box.animate(
        [
          {
            transform: flipTransform(origin.getBoundingClientRect(), box.getBoundingClientRect()),
            borderRadius: '24px',
          },
          { transform: 'none' },
        ],
        { duration: 480, easing: EASE_OUT },
      )
      backdrop.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 })
    }
    return () => {
      screen?.removeAttribute('inert')
      unlock()
    }
  }, [originOf])

  // Al cambiar de foto: la nueva entra desde el lado hacia el que se avanzó.
  useLayoutEffect(() => {
    if (shownIndex.current === index) return
    shownIndex.current = index
    if (!motionAllowed()) return
    figure.current?.animate(
      [
        { opacity: 0, transform: `translateX(${String(direction.current * 24)}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 280, easing: EASE_OUT },
    )
  }, [index])

  const close = useCallback(() => {
    if (closing.current) return
    const box = panel.current
    const origin = originOf(shownIndex.current)
    if (!box || !origin || !motionAllowed()) {
      onClose()
      return
    }
    closing.current = true
    backdrop.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 360,
      fill: 'forwards',
    })
    const shrink = box.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: flipTransform(origin.getBoundingClientRect(), box.getBoundingClientRect()),
          opacity: 0.6,
        },
      ],
      { duration: 360, easing: EASE_IN_OUT, fill: 'forwards' },
    )
    shrink.onfinish = onClose
    shrink.oncancel = onClose
  }, [onClose, originOf])

  function step(delta: 1 | -1) {
    direction.current = delta
    onStep(delta)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    } else if (event.key === 'Tab') {
      const items = Array.from(dialog.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
      const current = items.indexOf(document.activeElement as HTMLElement)
      const next = wrapFocus(current, items.length, event.shiftKey)
      if (next === undefined) return
      event.preventDefault()
      items[next]?.focus()
    }
  }

  if (!photo) return null
  const credit = photo.credit
  const counter = photoCounter(index, photos.length)

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="photo-viewer"
    >
      <div ref={backdrop} className="photo-viewer-backdrop" aria-hidden="true" onClick={close} />
      <div ref={panel} className="photo-viewer-panel bg-surface text-ink rounded-panel">
        <div ref={figure} className="photo-viewer-figure">
          <Photo
            key={photo.src}
            src={photo.src}
            sizes="(min-width: 72rem) 70rem, 100vw"
            alt={photo.alt}
            decoding="async"
            className="photo-viewer-img"
          />
        </div>
        <div className="photo-viewer-bar">
          <div className="min-w-0 flex-[1_1_14rem] text-sm">
            <h2 id={titleId} className="font-semibold">
              {photo.title}
            </h2>
            <p id={descriptionId} className="mt-0.5 leading-relaxed">
              {photo.description}
            </p>
            {credit && (
              <p className="text-ink-muted text-xs leading-relaxed">
                {credit.author} ·{' '}
                {credit.licenseUrl ? (
                  <a
                    className="underline underline-offset-2"
                    href={credit.licenseUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {credit.license}
                    <span className="sr-only"> (se abre en una pestaña nueva)</span>
                  </a>
                ) : (
                  credit.license
                )}{' '}
                ·{' '}
                <a
                  className="text-brand hover:text-brand-hover underline-offset-2 hover:underline"
                  href={credit.page}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Ver en Wikimedia Commons
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </a>
              </p>
            )}
          </div>
          <span className="text-ink-muted text-xs tabular-nums" aria-hidden="true">
            {counter}
          </span>
          <p className="sr-only" aria-live="polite">
            Foto {counter}: {photo.title}
          </p>
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Foto anterior"
              className={ICON_BUTTON}
              onClick={() => {
                step(-1)
              }}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Foto siguiente"
              className={ICON_BUTTON}
              onClick={() => {
                step(1)
              }}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Cerrar" className={ICON_BUTTON} onClick={close}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
