import { describe, expect, it } from 'vitest'

import { scrollProgress } from './footer'

describe('scrollProgress', () => {
  it('goes from 0 at the top to 1 at the bottom', () => {
    expect(scrollProgress(0, 3000, 1000)).toBe(0)
    expect(scrollProgress(1000, 3000, 1000)).toBe(0.5)
    expect(scrollProgress(2000, 3000, 1000)).toBe(1)
  })

  it('stays within 0 and 1 with overscroll', () => {
    expect(scrollProgress(-40, 3000, 1000)).toBe(0)
    expect(scrollProgress(2100, 3000, 1000)).toBe(1)
  })

  it('counts a page without scroll as fully read', () => {
    expect(scrollProgress(0, 800, 1000)).toBe(1)
  })
})
