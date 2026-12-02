import { Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cx } from '@/interfaces/components/ui/cx'

import { HERO_PHOTOS, type HeroPhoto } from './hero-photos'

const INTERVAL_MS = 6500

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Fotos del distrito que se alternan detrás del texto de la portada. La foto nueva entra en cuña
 * diagonal sobre la anterior. Se detiene al pasar el cursor o al enfocar sus controles, y no
 * avanza sola si se pidió reducir el movimiento.
 */
export function HeroCarousel({ photos = HERO_PHOTOS }: { photos?: readonly HeroPhoto[] }) {
  const [{ active, previous }, setSlides] = useState<{ active: number; previous?: number }>({
    active: 0,
  })
  const [paused, setPaused] = useState(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
  const photo = photos[active]

  function show(index: number) {
    setSlides((current) =>
      current.active === index ? current : { active: index, previous: current.active },
    )
  }

  useEffect(() => {
    if (paused || hovered || photos.length < 2) return
    const timer = window.setInterval(() => {
      setSlides((current) => ({
        active: (current.active + 1) % photos.length,
        previous: current.active,
      }))
    }, INTERVAL_MS)
    return () => {
      window.clearInterval(timer)
    }
  }, [paused, hovered, photos.length])

  return (
    <>
      <div
        className="hero-photo absolute inset-y-0 right-0 w-full md:w-[72%]"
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
              <img
                src={item.src}
                alt={item.alt}
                className="size-full object-cover"
                style={{ objectPosition: item.position }}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      <div
        className="absolute right-5 bottom-5 z-10 flex items-center gap-3 md:right-10"
        role="group"
        aria-label="Fotos de Carabayllo"
      >
        {photo && (
          <p className="hidden text-xs text-white/70 sm:block" aria-live="polite">
            {photo.place} · {photo.credit}
          </p>
        )}
        <div className="flex items-center gap-1.5">
          {photos.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Foto ${String(index + 1)}: ${item.place}`}
              aria-pressed={index === active}
              onClick={() => {
                show(index)
              }}
              className={cx(
                'h-2 rounded-full transition-all duration-300',
                index === active ? 'w-6 bg-[#f2c46d]' : 'w-2 bg-white/50 hover:bg-white/80',
              )}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label={paused ? 'Reanudar fotos' : 'Pausar fotos'}
          aria-pressed={paused}
          onClick={() => {
            setPaused((value) => !value)
          }}
          className="inline-flex size-7 items-center justify-center rounded-full border border-white/35 bg-black/25 text-white"
        >
          {paused ? (
            <Play size={12} fill="currentColor" aria-hidden="true" />
          ) : (
            <Pause size={12} fill="currentColor" aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  )
}
