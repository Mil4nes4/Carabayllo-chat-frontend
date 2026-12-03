import { Maximize2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

import { useCardLight } from '@/interfaces/fx/cursor-effects'
import { useInViewport } from '@/interfaces/hooks/useInViewport'

import { GALLERY, stepPhoto } from './home-gallery'
import { Photo } from './Photo'
import { PhotoViewer } from './PhotoViewer'

/**
 * «Conoce Carabayllo»: seis fotos que se revelan con un recorte al entrar en pantalla (ligado al
 * scroll donde el navegador lo admite; si no, al verse) con un zoom de salida. Cada foto es un
 * botón que abre el visor a pantalla completa; con mouse, se inclina, refleja la luz y muestra la
 * etiqueta «Clic para ver en grande» junto al cursor.
 */
export function HomeGallery() {
  const { ref, inView } = useInViewport<HTMLUListElement>({ once: true, amount: 0.15 })
  const light = useCardLight({ tilt: 4 })
  const buttons = useRef(new Map<number, HTMLButtonElement>())
  const opened = useRef(false)
  const [viewer, setViewer] = useState({ index: 0, open: false })

  const originOf = useCallback((index: number) => buttons.current.get(index), [])
  const step = useCallback((delta: 1 | -1) => {
    setViewer((current) => ({ ...current, index: stepPhoto(current.index, delta, GALLERY.length) }))
  }, [])
  const close = useCallback(() => {
    setViewer((current) => ({ ...current, open: false }))
  }, [])

  // Al cerrar, el foco vuelve a la foto que se estaba viendo (ya sin la página inerte).
  useEffect(() => {
    if (viewer.open || !opened.current) return
    buttons.current.get(viewer.index)?.focus({ preventScroll: true })
  }, [viewer.open, viewer.index])

  return (
    <>
      <ul ref={ref} data-shown={inView || undefined} className="home-gallery">
        {GALLERY.map((photo, index) => (
          <li key={photo.src} style={{ '--i': index % 3 } as CSSProperties}>
            <button
              ref={(element) => {
                if (element) buttons.current.set(index, element)
                const detach = light(element)
                return () => {
                  buttons.current.delete(index)
                  detach?.()
                }
              }}
              type="button"
              data-cursor="Clic para ver en grande"
              data-cursor-icon="zoom"
              aria-label={`Ver en grande: ${photo.alt}`}
              aria-haspopup="dialog"
              onClick={() => {
                opened.current = true
                setViewer({ index, open: true })
              }}
              // El recorte de entrada va en el botón (no en la figura): así la luz del borde,
              // que pinta el botón, se mueve junto con la foto y no queda corrida.
              className="home-photo reveal-photo group fx-light fx-tilt rounded-panel"
            >
              <figure className="border-line bg-surface rounded-panel overflow-hidden border">
                <div className="home-photo-frame aspect-[4/3] overflow-hidden">
                  <Photo
                    src={photo.src}
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="home-photo-zoom" aria-hidden="true">
                    <Maximize2 size={16} />
                  </span>
                </div>
                <figcaption className="px-3.5 pt-3 pb-3.5">
                  <span className="block text-sm font-medium">{photo.title}</span>
                  {photo.credit && (
                    <span className="text-ink-muted mt-0.5 block text-xs">
                      {photo.credit.author} · {photo.credit.license}
                    </span>
                  )}
                </figcaption>
              </figure>
            </button>
          </li>
        ))}
      </ul>
      {viewer.open && (
        <PhotoViewer
          photos={GALLERY}
          index={viewer.index}
          onStep={step}
          onClose={close}
          originOf={originOf}
        />
      )}
    </>
  )
}
