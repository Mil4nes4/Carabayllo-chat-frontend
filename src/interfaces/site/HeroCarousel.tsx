import { Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { cx } from '@/interfaces/components/ui/cx'

import { HERO_PHOTOS, type HeroPhoto } from './hero-photos'
import { Photo } from './Photo'

const INTERVAL_MS = 6500

// La foto ocupa el 72 % del ancho en escritorio y todo el ancho en pantallas angostas.
const SIZES = '(min-width: 768px) 72vw, 100vw'
const SIZES_FULL = '100vw'

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Fotos del distrito que se alternan detrás del texto de la portada. La foto nueva entra en cuña
 * diagonal sobre la anterior. Se detiene al pasar el cursor o al enfocar sus controles, y no
 * avanza sola si se pidió reducir el movimiento.
 */
export function HeroCarousel({
  photos = HERO_PHOTOS,
  full = false,
}: {
  photos?: readonly HeroPhoto[]
  /** Ocupa todo el ancho, sin el difuminado hacia el texto (portada de capítulos). */
  full?: boolean
}) {
  const [{ active, previous }, setSlides] = useState<{ active: number; previous?: number }>({
    active: 0,
  })
  const [paused, setPaused] = useState(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
  const photo = photos[active]
  const images = useRef<(HTMLImageElement | null)[]>([])
  // La siguiente foto se descarga antes de tiempo (no en diferido).
  const upcoming = (active + 1) % photos.length

  /**
   * Cambia de foto cuando la nueva ya está decodificada: así la cuña no arranca con la imagen a
   * medio pintar ni con un tirón por decodificarla en ese cuadro.
   */
  const activeIndex = useRef(active)
  useEffect(() => {
    activeIndex.current = active
  }, [active])

  const show = useCallback((pick: (current: number) => number) => {
    const image = images.current[pick(activeIndex.current)]
    // Si no se puede decodificar (falla la descarga o el navegador no lo admite), cambia igual.
    const ready = Promise.resolve()
      .then(() => image?.decode())
      .catch(() => undefined)
    void ready.then(() => {
      setSlides((current) => {
        const target = pick(current.active)
        return current.active === target ? current : { active: target, previous: current.active }
      })
    })
  }, [])

  useEffect(() => {
    if (paused || hovered || photos.length < 2) return
    const timer = window.setInterval(() => {
      show((current) => (current + 1) % photos.length)
    }, INTERVAL_MS)
    return () => {
      window.clearInterval(timer)
    }
  }, [paused, hovered, photos.length, show])

  return (
    <>
      <div
        className={cx('hero-photo absolute inset-y-0 right-0 w-full', !full && 'md:w-[72%]')}
        data-full={full || undefined}
        onMouseEnter={() => {
          setHovered(true)
        }}
        onMouseLeave={() => {
          setHovered(false)
        }}
      >
        <div className="hero-slides absolute inset-0">
          {photos.map((item, index) => (
            <div
              key={item.src}
              className="hero-slide absolute inset-0 overflow-hidden"
              data-active={index === active}
              data-leaving={index === previous}
              aria-hidden={index !== active}
            >
              <Photo
                imgRef={(node) => {
                  images.current[index] = node
                }}
                src={item.src}
                sizes={full ? SIZES_FULL : SIZES}
                alt={item.alt}
                className="size-full object-cover"
                style={{ objectPosition: item.position }}
                loading={index === active || index === upcoming ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      <div
        className="absolute right-[max(0.75rem,env(safe-area-inset-right))] bottom-2 z-10 flex items-center gap-1 md:right-[max(2rem,env(safe-area-inset-right))] md:bottom-3"
        role="group"
        aria-label="Fotos de Carabayllo"
      >
        {photo && (
          <p className="mr-2 hidden text-xs text-white/70 sm:block" aria-live="polite">
            {photo.place} · {photo.credit}
          </p>
        )}
        <div className="flex items-center">
          {photos.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Foto ${String(index + 1)}: ${item.place}`}
              aria-pressed={index === active}
              onClick={() => {
                show(() => index)
              }}
              // El botón mide 44 px para el dedo; la píldora visible va adentro.
              className="group grid size-11 place-items-center"
            >
              <span
                aria-hidden="true"
                className={cx(
                  'block h-2 rounded-full transition-all duration-300',
                  index === active ? 'w-6 bg-[#f2c46d]' : 'w-2 bg-white/50 group-hover:bg-white/80',
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={paused ? 'Reanudar fotos' : 'Pausar fotos'}
          aria-pressed={paused}
          onClick={() => {
            setPaused((value) => !value)
          }}
          className="group grid size-11 place-items-center text-white"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-full border border-white/35 bg-black/25 group-hover:bg-black/40"
          >
            {paused ? (
              <Play size={12} fill="currentColor" aria-hidden="true" />
            ) : (
              <Pause size={12} fill="currentColor" aria-hidden="true" />
            )}
          </span>
        </button>
      </div>
    </>
  )
}
