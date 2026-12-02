import { describe, expect, it } from 'vitest'

import { DRAWER_OPEN_AT, drawerOpening } from './drawer'

describe('drawerOpening', () => {
  it('abre del todo con el cursor encima y cierra lejos', () => {
    expect(drawerOpening(0)).toBe(1)
    expect(drawerOpening(70)).toBe(1)
    expect(drawerOpening(330)).toBe(0)
    expect(drawerOpening(900)).toBe(0)
  })

  it('crece a medida que el cursor se acerca', () => {
    expect(drawerOpening(200)).toBeCloseTo(0.5)
    expect(drawerOpening(250)).toBeLessThan(drawerOpening(150))
  })

  it('queda abierto (con polilla) a menos de unos 110 px', () => {
    expect(drawerOpening(100)).toBeGreaterThanOrEqual(DRAWER_OPEN_AT)
    expect(drawerOpening(120)).toBeLessThan(DRAWER_OPEN_AT)
  })
})
