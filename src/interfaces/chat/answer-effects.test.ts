import { describe, expect, it } from 'vitest'

import { MAX_FEEDBACK_COMMENT } from '@/domain'

import {
  charRing,
  countdown,
  DEFAULT_RETRY_SECONDS,
  RATING_PROMPT,
  RATING_THANKS,
  ratingLabel,
} from './answer-effects'

describe('ratingLabel', () => {
  it('invites to rate when nothing is previewed', () => {
    expect(ratingLabel(undefined, false)).toBe(RATING_PROMPT)
    expect(ratingLabel(0, false)).toBe(RATING_PROMPT)
    expect(ratingLabel(6, false)).toBe(RATING_PROMPT)
  })

  it('names every previewed rating', () => {
    expect([1, 2, 3, 4, 5].map((stars) => ratingLabel(stars, false))).toEqual([
      '1 de 5 · Mala',
      '2 de 5 · Regular',
      '3 de 5 · Aceptable',
      '4 de 5 · Buena',
      '5 de 5 · Muy buena',
    ])
  })

  it('thanks once rated, whatever is under the cursor', () => {
    expect(ratingLabel(2, true)).toBe(RATING_THANKS)
    expect(ratingLabel(undefined, true)).toBe('Gracias por tu calificación')
  })
})

describe('charRing', () => {
  it('fills with the comment and stays quiet while there is room', () => {
    expect(charRing(0, MAX_FEEDBACK_COMMENT)).toEqual({ progress: 0, warn: false, notice: '' })
    expect(charRing(250, 500)).toEqual({ progress: 0.5, warn: false, notice: '' })
  })

  it('tells what is left near the limit and warns at the end', () => {
    expect(charRing(401, 500)).toEqual({
      progress: 0.802,
      warn: false,
      notice: '99 caracteres disponibles',
    })
    expect(charRing(451, 500).warn).toBe(true)
    expect(charRing(499, 500).notice).toBe('1 carácter disponible')
    expect(charRing(600, 500)).toEqual({
      progress: 1,
      warn: true,
      notice: '0 caracteres disponibles',
    })
  })
})

describe('countdown', () => {
  it('counts whole seconds down to done', () => {
    expect(countdown(8, 0)).toEqual({ remaining: 8, progress: 0, done: false })
    expect(countdown(8, 1000)).toEqual({ remaining: 7, progress: 0.125, done: false })
    expect(countdown(8, 7500).remaining).toBe(1)
    expect(countdown(8, 8000)).toEqual({ remaining: 0, progress: 1, done: true })
    expect(countdown(8, 20_000).done).toBe(true)
  })

  it('is done at once with no wait and uses 8 s by default', () => {
    expect(countdown(0, 0).done).toBe(true)
    expect(DEFAULT_RETRY_SECONDS).toBe(8)
  })
})
