import { describe, expect, it } from 'vitest'

import { OFFICES, officeStatus } from '@/interfaces/site/offices'

import { checklistProgress, needsReadMore, termSquares } from './detail-effects'

describe('checklistProgress', () => {
  it('counts the ready requirements', () => {
    expect(checklistProgress([true, false, true, false])).toMatchObject({
      done: 2,
      total: 4,
      complete: false,
      label: '2 de 4 listos',
    })
  })

  it('is complete only when every requirement is ready', () => {
    expect(checklistProgress([true, true, true])).toMatchObject({
      complete: true,
      label: 'Todo listo para presentar.',
    })
    expect(checklistProgress([true, true, false]).complete).toBe(false)
  })

  it('never calls an empty list complete', () => {
    expect(checklistProgress([])).toMatchObject({ done: 0, total: 0, complete: false })
  })
})

describe('needsReadMore', () => {
  it('offers «Leer completo» only beyond three lines', () => {
    expect(needsReadMore(66, 22)).toBe(false)
    expect(needsReadMore(68, 22)).toBe(false)
    expect(needsReadMore(88, 22)).toBe(true)
  })

  it('ignores missing measurements', () => {
    expect(needsReadMore(0, 22)).toBe(false)
    expect(needsReadMore(120, 0)).toBe(false)
    expect(needsReadMore(120, Number.NaN)).toBe(false)
  })

  it('accepts another number of visible lines', () => {
    expect(needsReadMore(66, 22, 2)).toBe(true)
  })
})

describe('termSquares', () => {
  it('draws one square per working day up to ten', () => {
    expect(termSquares(1)).toEqual({ squares: 1, extra: 0 })
    expect(termSquares(10)).toEqual({ squares: 10, extra: 0 })
  })

  it('summarizes the rest of a longer term', () => {
    expect(termSquares(28)).toEqual({ squares: 10, extra: 18 })
    expect(termSquares(30)).toEqual({ squares: 10, extra: 20 })
  })

  it('draws nothing without a usable term or with a very long one', () => {
    expect(termSquares(undefined)).toEqual({ squares: 0, extra: 0 })
    expect(termSquares(0)).toEqual({ squares: 0, extra: 0 })
    expect(termSquares(2.5)).toEqual({ squares: 0, extra: 0 })
    expect(termSquares(45)).toEqual({ squares: 0, extra: 0 })
  })
})

describe('officeStatus', () => {
  const [palace, stadium] = OFFICES
  if (!palace || !stadium) throw new Error('faltan sedes')
  // 1 de diciembre de 2026 fue martes; 5 de diciembre, sábado.
  const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes)

  it('says how long until an open office closes', () => {
    expect(officeStatus(palace, at(1, 11, 22))).toEqual({
      open: true,
      next: 'Cierra en 6 h 8 min',
    })
    expect(officeStatus(palace, at(5, 11, 0))).toEqual({ open: true, next: 'Cierra en 1 h' })
  })

  it('says when a closed office opens again', () => {
    expect(officeStatus(stadium, at(1, 7, 15))).toEqual({
      open: false,
      next: 'Abre hoy a las 08:00',
    })
    expect(officeStatus(stadium, at(5, 11, 0))).toEqual({
      open: false,
      next: 'Abre el lunes a las 08:00',
    })
    expect(officeStatus(palace, at(4, 18, 0))).toEqual({
      open: false,
      next: 'Abre mañana a las 09:00',
    })
  })
})
