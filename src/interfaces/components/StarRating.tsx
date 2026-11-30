import { Star } from 'lucide-react'

import { RATING_VALUES, type Stars } from '@/domain'

import { cx } from './ui/cx'

export interface StarRatingProps {
  value: Stars | undefined
  onRate: (stars: Stars) => void
}

export function StarRating({ value, onRate }: StarRatingProps) {
  const isRated = value !== undefined

  return (
    <div role="group" aria-label="Califica esta respuesta" className="flex items-center gap-0.5">
      {RATING_VALUES.map((stars) => {
        const filled = value !== undefined && stars <= value
        return (
          <button
            key={stars}
            type="button"
            disabled={isRated}
            onClick={() => {
              onRate(stars)
            }}
            aria-label={`${String(stars)} ${stars === 1 ? 'estrella' : 'estrellas'}`}
            aria-pressed={value === stars}
            className={cx(
              'rounded-control inline-flex size-8 items-center justify-center transition-colors',
              filled ? 'text-accent' : 'text-ink-muted',
              !isRated && 'hover:text-accent hover:bg-sunken',
            )}
          >
            <Star
              size={18}
              strokeWidth={1.5}
              fill={filled ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        )
      })}
      {isRated && <span className="text-ink-muted ml-2 text-xs">Gracias por tu calificación</span>}
    </div>
  )
}
