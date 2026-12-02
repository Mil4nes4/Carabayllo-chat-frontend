import { describe, expect, it } from 'vitest'

import { railProgress, sameMarks, stepMarks } from './how-to-rail'

describe('how-to rail', () => {
  it('fills from the moment the box crosses the reading line until it leaves it', () => {
    expect(railProgress({ top: 600, height: 400 }, 500)).toBe(0)
    expect(railProgress({ top: 300, height: 400 }, 500)).toBe(0.5)
    expect(railProgress({ top: -200, height: 400 }, 500)).toBe(1)
    expect(railProgress({ top: 100, height: 0 }, 500)).toBe(1)
  })

  it('turns steps into checks once they move above the line', () => {
    const boxes = [
      { top: 0, height: 100 },
      { top: 120, height: 100 },
      { top: 240, height: 100 },
    ]
    // Línea a 180: el primero ya pasó, el segundo está en la línea, el tercero aún viene.
    expect(stepMarks(boxes, 180)).toEqual(['passed', 'current', 'upcoming'])
    expect(stepMarks(boxes, 1000)).toEqual(['passed', 'passed', 'passed'])
    expect(stepMarks(boxes, -100)).toEqual(['upcoming', 'upcoming', 'upcoming'])
  })

  it('never marks a step as passed and current at once', () => {
    // Centro 25 px sobre la línea con alto 100: pasado gana.
    expect(stepMarks([{ top: 0, height: 100 }], 76)).toEqual(['passed'])
    expect(stepMarks([{ top: 0, height: 100 }], 75)).toEqual(['current'])
  })

  it('compares marks to skip useless renders', () => {
    expect(sameMarks(['passed', 'current'], ['passed', 'current'])).toBe(true)
    expect(sameMarks(['passed', 'current'], ['passed', 'passed'])).toBe(false)
    expect(sameMarks(['passed'], ['passed', 'passed'])).toBe(false)
  })
})
