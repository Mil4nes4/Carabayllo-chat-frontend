import { describe, expect, it } from 'vitest'

import {
  StaticProcedureCatalog,
  toProcedure,
  toSentenceCase,
  toTitleCase,
  type ProcedureRecord,
} from './static-procedure-catalog'

function record(overrides: Partial<ProcedureRecord> = {}): ProcedureRecord {
  return {
    codigo: 'SE14617741',
    nombre: 'DUPLICADO DE STICKER VEHICULAR',
    tipo: 'Servicio',
    tema: 'Transporte y mototaxis',
    descripcion: ' Servicio exclusivo. ',
    requisitos: ['Solicitud ', ' ', 'Copia de la denuncia'],
    monto: '14.90',
    gratuito: false,
    plazo: 5,
    calificacion: '',
    unidad: 'SUB GERENCIA DE TRANSPORTE',
    pagina: 575,
    ord535: 'eliminado',
    ...overrides,
  }
}

describe('toSentenceCase', () => {
  it('converts all-caps titles keeping acronyms and proper nouns', () => {
    expect(toSentenceCase('CERTIFICADO DE ITSE EN CARABAYLLO')).toBe(
      'Certificado de ITSE en Carabayllo',
    )
  })

  it('keeps titles that are already in sentence case', () => {
    expect(toSentenceCase('Matrimonio civil')).toBe('Matrimonio civil')
  })

  it('only converts the uppercase head before a parenthesis', () => {
    expect(toSentenceCase('LICENCIA DE FUNCIONAMIENTO PARA BODEGAS (Con ITSE posterior)')).toBe(
      'Licencia de funcionamiento para bodegas (Con ITSE posterior)',
    )
  })

  it('leaves text without letters unchanged', () => {
    expect(toSentenceCase('123')).toBe('123')
  })
})

describe('toTitleCase', () => {
  it('formats office names', () => {
    expect(toTitleCase('SUB GERENCIA DE COMERCIALIZACION Y GESTION')).toBe(
      'Subgerencia de Comercialización y Gestión',
    )
    expect(toTitleCase('GERENCIA DE FISCALIZACION')).toBe('Gerencia de Fiscalización')
    expect(toTitleCase('')).toBe('')
  })
})

describe('toProcedure', () => {
  it('maps a record to the domain model', () => {
    expect(toProcedure(record())).toEqual({
      code: 'SE14617741',
      name: 'Duplicado de sticker vehicular',
      kind: 'Servicio',
      topic: 'Transporte y mototaxis',
      description: 'Servicio exclusivo.',
      requirements: ['Solicitud', 'Copia de la denuncia'],
      fee: { kind: 'amount', soles: 14.9 },
      termDays: 5,
      approval: '',
      office: 'Subgerencia de Transporte',
      page: 575,
      amendment: 'removed',
    })
  })

  it('maps free, unspecified and amended procedures', () => {
    expect(
      toProcedure(record({ monto: null, gratuito: true, ord535: 'modificado' })),
    ).toMatchObject({
      fee: { kind: 'free' },
      amendment: 'modified',
    })
    expect(toProcedure(record({ monto: null, plazo: null, ord535: null }))).toMatchObject({
      fee: { kind: 'unspecified' },
      termDays: undefined,
      amendment: undefined,
    })
  })
})

describe('StaticProcedureCatalog', () => {
  it('validates and maps the loaded records', async () => {
    const catalog = new StaticProcedureCatalog(() => Promise.resolve([record()]))
    const procedures = await catalog.load()
    expect(procedures).toHaveLength(1)
    expect(procedures[0]?.name).toBe('Duplicado de sticker vehicular')
  })

  it('rejects malformed data', async () => {
    const catalog = new StaticProcedureCatalog(() => Promise.resolve([{ codigo: 'x' }]))
    await expect(catalog.load()).rejects.toThrow()
  })

  it('loads the bundled TUPA 2024 data', async () => {
    const procedures = await new StaticProcedureCatalog().load()
    expect(procedures).toHaveLength(268)
    expect(new Set(procedures.map((p) => p.code)).size).toBe(268)
    expect(procedures.filter((p) => p.amendment === 'removed')).toHaveLength(33)
    expect(procedures.filter((p) => p.amendment === 'modified')).toHaveLength(3)
  })
})
