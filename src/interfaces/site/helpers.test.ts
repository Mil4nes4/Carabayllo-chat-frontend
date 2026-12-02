import { describe, expect, it } from 'vitest'

import { buildProcedure } from '@/application/testing/fakes'
import { speakableText } from '@/interfaces/chat/speakable-text'
import { checklistText, formatFee, formatTerm, summarize } from '@/interfaces/procedures/format'

import { isOpen, nextChange, OFFICES } from './offices'
import { cameraFrames } from './tour-camera'

const [palace, stadium] = OFFICES
if (!palace || !stadium) throw new Error('faltan sedes')

// 1 de diciembre de 2026 fue martes; 5 de diciembre, sábado; 6 de diciembre, domingo.
const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes)

describe('isOpen', () => {
  it('follows the weekday schedule of both offices', () => {
    expect(isOpen(palace, at(1, 8))).toBe(true)
    expect(isOpen(palace, at(1, 17, 29))).toBe(true)
    expect(isOpen(palace, at(1, 17, 30))).toBe(false)
    expect(isOpen(stadium, at(1, 7, 59))).toBe(false)
  })

  it('opens only the town hall on Saturday mornings and nothing on Sunday', () => {
    expect(isOpen(palace, at(5, 10))).toBe(true)
    expect(isOpen(palace, at(5, 12))).toBe(false)
    expect(isOpen(stadium, at(5, 10))).toBe(false)
    expect(isOpen(palace, at(6, 10))).toBe(false)
  })
})

describe('nextChange', () => {
  it('says how long until closing or when it opens next', () => {
    expect(nextChange(palace, at(1, 15, 15))).toBe('Cierra en 2 h 15 min')
    expect(nextChange(palace, at(1, 17, 0))).toBe('Cierra en 30 min')
    expect(nextChange(palace, at(1, 7, 0))).toBe('Abre hoy a las 08:00')
    expect(nextChange(palace, at(1, 18, 0))).toBe('Abre mañana a las 08:00')
    expect(nextChange(palace, at(5, 13, 0))).toBe('Abre el lunes a las 08:00')
    expect(nextChange(stadium, at(4, 18, 0))).toBe('Abre el lunes a las 08:00')
    expect(nextChange(palace, at(4, 18, 0))).toBe('Abre mañana a las 09:00')
  })
})

describe('procedure formatting', () => {
  it('formats fees and terms', () => {
    expect(formatFee(buildProcedure({ fee: { kind: 'amount', soles: 1234.5 } }))).toBe(
      'S/ 1,234.50',
    )
    expect(formatFee(buildProcedure({ fee: { kind: 'free' } }))).toBe('Gratuito')
    expect(formatFee(buildProcedure({ fee: { kind: 'unspecified' } }))).toBe('No indica')
    expect(formatTerm(buildProcedure({ termDays: 1 }))).toBe('1 día hábil')
    expect(formatTerm(buildProcedure({ termDays: undefined }))).toBe('Inmediato')
    expect(formatTerm(buildProcedure({ termDays: undefined, approval: 'Evaluación previa' }))).toBe(
      'No indica',
    )
  })

  it('summarizes long descriptions at a sentence boundary', () => {
    const sentence = 'a'.repeat(200) + '. '
    expect(summarize('Corta.')).toBe('Corta.')
    expect(summarize(sentence + 'b'.repeat(300))).toBe('a'.repeat(200) + '.')
    expect(summarize('c'.repeat(500))).toMatch(/…$/)
  })

  it('builds a plain-text checklist', () => {
    const text = checklistText(buildProcedure())
    expect(text).toContain('[ ] 2. Copia del DNI')
    expect(text).toContain('Costo: Gratuito · Plazo: 2 días hábiles')
    expect(text).toContain('pág. 120')
    expect(checklistText(buildProcedure({ requirements: [] }))).toContain('no indica requisitos')
  })
})

describe('speakableText', () => {
  it('drops markdown, citation marks and the currency symbol', () => {
    expect(speakableText('**Cuesta** S/ 14.90 [1]\n\n- Ver [ficha](https://x.pe)')).toBe(
      'Cuesta 14.90 - Ver ficha',
    )
  })
})

describe('cameraFrames', () => {
  it('ends with the whole landscape in view on a wide screen', () => {
    // 1920 x 700: el paisaje mide 616 x 2112 y no cabe; la vista final lo achica hasta caber.
    const c = cameraFrames(1920, 700)
    expect(c.wholeScale).toBeCloseTo(1920 / 2112, 3)
    expect(c.whole).toBeCloseTo(0, 3)
  })

  it('centres the landscape when it is narrower than the view', () => {
    const c = cameraFrames(3840, 800)
    expect(c.wholeScale).toBe(1)
    expect(c.whole).toBeGreaterThan(0)
  })

  it('does not shrink the final view below half on a phone', () => {
    const c = cameraFrames(390, 300)
    expect(c.wholeScale).toBe(0.5)
    expect(c.scale).toBeGreaterThanOrEqual(1.15)
    expect(c.scale).toBeLessThanOrEqual(1.9)
  })
})
