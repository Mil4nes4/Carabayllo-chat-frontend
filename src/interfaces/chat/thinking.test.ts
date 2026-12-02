import { describe, expect, it } from 'vitest'

import {
  nextThinkingChange,
  PHRASE_MS,
  SLOW_AFTER_MS,
  SLOW_PHRASE_MS,
  THINKING_PHRASES,
  thinkingState,
} from './thinking'

describe('thinkingState', () => {
  it('starts with the first phrase and a normal wait', () => {
    expect(thinkingState(0)).toEqual({ phrase: 0, slow: false })
    expect(thinkingState(-50)).toEqual({ phrase: 0, slow: false })
  })

  it('rotates the phrases and wraps around', () => {
    expect(thinkingState(PHRASE_MS).phrase).toBe(1)
    expect(thinkingState(PHRASE_MS * 3 + 10).phrase).toBe(3)
    expect(thinkingState(PHRASE_MS * THINKING_PHRASES.length).phrase).toBe(0)
  })

  it('turns slow at the threshold and rotates more slowly after it', () => {
    expect(thinkingState(SLOW_AFTER_MS - 1).slow).toBe(false)
    const atSlow = thinkingState(SLOW_AFTER_MS)
    expect(atSlow.slow).toBe(true)
    expect(thinkingState(SLOW_AFTER_MS + SLOW_PHRASE_MS - 1).phrase).toBe(atSlow.phrase)
    expect(thinkingState(SLOW_AFTER_MS + SLOW_PHRASE_MS).phrase).toBe(
      (atSlow.phrase + 1) % THINKING_PHRASES.length,
    )
  })

  it('schedules the next change at the next phrase or at the slow threshold', () => {
    expect(nextThinkingChange(0)).toBe(PHRASE_MS)
    expect(nextThinkingChange(PHRASE_MS + 500)).toBe(PHRASE_MS - 500)
    expect(nextThinkingChange(SLOW_AFTER_MS - 100)).toBe(100)
    expect(nextThinkingChange(SLOW_AFTER_MS + 1000)).toBe(SLOW_PHRASE_MS - 1000)
  })
})
