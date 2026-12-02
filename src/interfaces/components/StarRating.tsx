import { Star } from 'lucide-react'
import { useState, type CSSProperties, type FocusEvent } from 'react'

import { RATING_VALUES, type Stars } from '@/domain'
import { ratingLabel } from '@/interfaces/chat/answer-effects'

import { SwapText } from './SwapText'
import { cx } from './ui/cx'

export interface StarRatingProps {
  value: Stars | undefined
  onRate: (stars: Stars) => void
}

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300]

/**
 * Estrellas con vista previa (al pasar el cursor o mover el foco: «4 de 5 · Buena»). Al calificar,
 * las estrellas saltan una tras otra, la elegida suelta chispas ámbar y aparece «Gracias».
 */
export function StarRating({ value, onRate }: StarRatingProps) {
  const isRated = value !== undefined
  const [preview, setPreview] = useState<number | undefined>()
  // Solo salta la calificación que se hizo ahora (no una que ya venía hecha).
  const [initial] = useState(value)
  const justRated = isRated && initial === undefined
  const shown = isRated ? undefined : preview

  function leave(event: FocusEvent<HTMLDivElement>) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))
      return
    setPreview(undefined)
  }

  return (
    <div
      role="group"
      aria-label="Califica esta respuesta"
      className="star-rating flex flex-wrap items-center gap-0.5"
      data-rated={isRated || undefined}
      onPointerLeave={() => {
        setPreview(undefined)
      }}
      onBlur={leave}
    >
      {RATING_VALUES.map((stars) => {
        const filled = value !== undefined && stars <= value
        const previewed = shown !== undefined && stars <= shown
        return (
          <button
            key={stars}
            type="button"
            disabled={isRated}
            onClick={() => {
              onRate(stars)
            }}
            onPointerEnter={() => {
              setPreview(stars)
            }}
            onFocus={() => {
              setPreview(stars)
            }}
            aria-label={`${String(stars)} ${stars === 1 ? 'estrella' : 'estrellas'}`}
            aria-pressed={value === stars}
            data-preview={previewed || undefined}
            data-pop={(justRated && filled) || undefined}
            data-chosen={(justRated && value === stars) || undefined}
            style={{ '--i': stars - 1 } as CSSProperties}
            className={cx(
              'star-btn relative inline-flex size-8 items-center justify-center rounded-full transition-colors duration-150',
              filled || previewed ? 'text-brand' : 'text-ink-muted',
              !isRated && 'hover:bg-sunken',
            )}
          >
            <Star
              size={17}
              strokeWidth={1.5}
              fill={filled || previewed ? 'currentColor' : 'none'}
              fillOpacity={filled ? 1 : 0.3}
              aria-hidden="true"
            />
            {justRated && value === stars && (
              <span className="star-sparks" aria-hidden="true">
                {SPARK_ANGLES.map((angle) => (
                  <i key={angle} style={{ '--a': `${String(angle)}deg` } as CSSProperties} />
                ))}
              </span>
            )}
          </button>
        )
      })}
      <span aria-hidden="true" className="star-label text-ink-muted ml-2 text-xs">
        <SwapText text={ratingLabel(shown, isRated)} />
      </span>
      <span role="status" className="sr-only">
        {isRated ? `Calificaste con ${String(value)} de 5. Gracias por tu calificación.` : ''}
      </span>
    </div>
  )
}
