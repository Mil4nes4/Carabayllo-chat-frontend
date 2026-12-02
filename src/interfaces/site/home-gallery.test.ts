import { describe, expect, it } from 'vitest'

import { flipTransform, GALLERY, photoCounter, stepPhoto, wrapFocus } from './home-gallery'
import { arrowPull } from './keep-exploring'

describe('stepPhoto', () => {
  it('moves to the previous and next photo', () => {
    expect(stepPhoto(2, 1, 6)).toBe(3)
    expect(stepPhoto(2, -1, 6)).toBe(1)
  })

  it('wraps around at both ends', () => {
    expect(stepPhoto(5, 1, 6)).toBe(0)
    expect(stepPhoto(0, -1, 6)).toBe(5)
  })

  it('survives an empty gallery', () => {
    expect(stepPhoto(0, 1, 0)).toBe(0)
  })
})

describe('photoCounter', () => {
  it('counts from one', () => {
    expect(photoCounter(0, 6)).toBe('1 de 6')
    expect(photoCounter(5, 6)).toBe('6 de 6')
  })
})

describe('GALLERY', () => {
  it('has six photos, each with its real credit', () => {
    expect(GALLERY).toHaveLength(6)
    for (const photo of GALLERY) {
      expect(photo.credit?.src).toBe(photo.src)
      expect(photo.credit?.page).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    }
  })
})

describe('flipTransform', () => {
  it('maps the viewer box back onto the photo box', () => {
    const photo = { left: 100, top: 300, width: 200, height: 150 }
    const viewer = { left: 20, top: 40, width: 1000, height: 750 }
    expect(flipTransform(photo, viewer)).toBe('translate(80.0px, 260.0px) scale(0.2000, 0.2000)')
  })

  it('is the identity for the same box', () => {
    const box = { left: 0, top: 0, width: 10, height: 10 }
    expect(flipTransform(box, box)).toBe('translate(0.0px, 0.0px) scale(1.0000, 1.0000)')
  })
})

describe('wrapFocus', () => {
  it('jumps from the last element back to the first', () => {
    expect(wrapFocus(4, 5, false)).toBe(0)
    expect(wrapFocus(2, 5, false)).toBeUndefined()
  })

  it('jumps from the first element (or the dialog) to the last going backwards', () => {
    expect(wrapFocus(0, 5, true)).toBe(4)
    expect(wrapFocus(-1, 5, true)).toBe(4)
    expect(wrapFocus(3, 5, true)).toBeUndefined()
  })

  it('does nothing without focusable elements', () => {
    expect(wrapFocus(-1, 0, false)).toBeUndefined()
  })
})

describe('arrowPull', () => {
  const arrow = { left: 100, top: 100, width: 40, height: 40 }

  it('follows the cursor a little', () => {
    expect(arrowPull(arrow, 170, 120)).toEqual({ x: 6, y: 0 })
  })

  it('stays within its limits', () => {
    expect(arrowPull(arrow, 2000, 2000)).toEqual({ x: 22, y: 10 })
    expect(arrowPull(arrow, -2000, -2000)).toEqual({ x: -18, y: -10 })
  })
})
