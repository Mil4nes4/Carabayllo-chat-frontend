import { describe, expect, it } from 'vitest'

import { MAX_SIGN_LEAN, requestedPath, signLean } from './not-found'

describe('signLean', () => {
  it('stays level when the cursor is straight ahead of the sign', () => {
    expect(signLean(200, 0, 1)).toBeCloseTo(0)
    expect(signLean(-200, 0, -1)).toBeCloseTo(0)
  })

  it('tilts toward the cursor, half the angle', () => {
    // 45° hacia abajo a la derecha: el letrero derecho baja la punta 22,5° → tope de 12°.
    expect(signLean(100, 100, 1)).toBe(MAX_SIGN_LEAN)
    expect(signLean(300, 30, 1)).toBeCloseTo((Math.atan2(30, 300) * 180) / Math.PI / 2)
  })

  it('mirrors the left sign', () => {
    expect(signLean(-300, 30, -1)).toBeCloseTo(-signLean(300, 30, 1))
  })

  it('never passes the limit, even with the cursor behind the sign', () => {
    for (const [dx, dy] of [
      [-500, 400],
      [0, -900],
      [10, 900],
    ] as const) {
      expect(Math.abs(signLean(dx, dy, 1))).toBeLessThanOrEqual(MAX_SIGN_LEAN)
      expect(Math.abs(signLean(dx, dy, -1))).toBeLessThanOrEqual(MAX_SIGN_LEAN)
    }
  })
})

describe('requestedPath', () => {
  it('decodes the address', () => {
    expect(requestedPath('/p%C3%A1gina%20perdida')).toBe('/página perdida')
  })

  it('keeps a malformed address as is', () => {
    expect(requestedPath('/roto%E0%A4%A')).toBe('/roto%E0%A4%A')
  })
})
