import { describe, expect, it } from 'vitest'

import { citationThread, isBoxVisible, type Box } from './citation-thread'

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
})

const screen = box(0, 0, 1440, 900)

describe('isBoxVisible', () => {
  it('needs some of the box inside the clip', () => {
    expect(isBoxVisible(box(100, 100, 200, 80), screen)).toBe(true)
    expect(isBoxVisible(box(100, 890, 200, 80), screen)).toBe(false)
    expect(isBoxVisible(box(100, 1000, 200, 80), screen)).toBe(false)
    expect(isBoxVisible(box(100, 100, 0, 0), screen)).toBe(false)
  })
})

describe('citationThread', () => {
  const cite = box(400, 200, 20, 16)

  it('goes down to the top edge of a source below the answer', () => {
    const thread = citationThread(cite, box(300, 400, 300, 120), screen)
    expect(thread?.end).toEqual({ x: 328, y: 400 })
    expect(thread?.d).toBe('M410 216 C 410 256, 328 350, 328 400')
  })

  it('goes up when the source is above the citation', () => {
    const thread = citationThread(cite, box(300, 40, 300, 100), screen)
    expect(thread?.end).toEqual({ x: 328, y: 140 })
    expect(thread?.d.startsWith('M410 200 C 410 160')).toBe(true)
  })

  it('reaches the left edge of a source in the side column', () => {
    const thread = citationThread(cite, box(1100, 150, 300, 100), screen)
    expect(thread?.end).toEqual({ x: 1100, y: 208 })
    expect(thread?.d.startsWith('M420 208 C')).toBe(true)
  })

  it('keeps the end inside the visible part of a tall source', () => {
    const thread = citationThread(cite, box(1100, -300, 300, 400), box(0, 0, 1440, 900))
    expect(thread?.end.y).toBe(88)
  })

  it('draws nothing when the source is out of sight', () => {
    expect(citationThread(cite, box(300, 1200, 300, 120), screen)).toBeUndefined()
    expect(citationThread(cite, box(300, 400, 300, 120), box(0, 0, 1440, 380))).toBeUndefined()
  })
})
