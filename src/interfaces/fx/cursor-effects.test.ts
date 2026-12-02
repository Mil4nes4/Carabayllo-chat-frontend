import { describe, expect, it } from 'vitest'

import { magneticOffset, tiltAngles } from '@/interfaces/fx/cursor-effects'

const rect = { left: 100, top: 50, width: 200, height: 40 }

describe('magneticOffset', () => {
  it('no mueve el botón con el puntero en el centro', () => {
    expect(magneticOffset(rect, 200, 70, 6)).toEqual({ x: 0, y: 0 })
  })

  it('llega a la fuerza completa en el borde y no la pasa fuera de él', () => {
    expect(magneticOffset(rect, 300, 70, 6).x).toBe(6)
    expect(magneticOffset(rect, 900, 70, 6).x).toBe(6)
    expect(magneticOffset(rect, 200, 50, 6).y).toBeCloseTo(-3.6)
  })
})

describe('tiltAngles', () => {
  it('inclina hacia la esquina donde está el puntero, hasta el máximo', () => {
    expect(tiltAngles({ width: 100, height: 100 }, 100, 0, 3)).toEqual({ rx: 3, ry: 3 })
    expect(tiltAngles({ width: 100, height: 100 }, 50, 50, 3)).toEqual({ rx: 0, ry: 0 })
  })
})
