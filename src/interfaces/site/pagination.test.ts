import { describe, expect, it } from 'vitest'

import { pageItems } from './pagination'

describe('pageItems', () => {
  it('shows every page when there are few', () => {
    expect(pageItems(1, 1)).toEqual([1])
    expect(pageItems(2, 3)).toEqual([1, 2, 3])
    expect(pageItems(3, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('keeps the first and the last page and skips the rest with a gap', () => {
    expect(pageItems(1, 8)).toEqual([1, 2, 3, 4, 'gap', 8])
    expect(pageItems(8, 8)).toEqual([1, 'gap', 5, 6, 7, 8])
    expect(pageItems(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10])
  })

  it('never hides a single page behind a gap', () => {
    expect(pageItems(4, 8)).toEqual([1, 2, 3, 4, 5, 'gap', 8])
  })

  it('returns nothing without pages', () => {
    expect(pageItems(1, 0)).toEqual([])
  })
})
