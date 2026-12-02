import { describe, expect, it, vi } from 'vitest'

import type { Procedure } from '@/domain'

import {
  catalogFigures,
  BrowseProcedures,
  normalizeText,
  pickProcedures,
  searchProcedures,
  summarizeTopics,
} from './browse-procedures'

function procedure(overrides: Partial<Procedure> = {}): Procedure {
  return {
    code: 'P1',
    name: 'Licencia de funcionamiento',
    kind: 'Procedimiento',
    topic: 'Negocios y publicidad',
    description: '',
    requirements: [],
    fee: { kind: 'amount', soles: 100 },
    termDays: 10,
    approval: 'Evaluación previa',
    office: 'Subgerencia',
    page: 1,
    amendment: undefined,
    ...overrides,
  }
}

const LIST: readonly Procedure[] = [
  procedure({
    code: 'A',
    name: 'Matrimonio civil',
    topic: 'Registro civil y documentos',
    fee: { kind: 'amount', soles: 264.6 },
    termDays: undefined,
    approval: 'Aprobación automática',
  }),
  procedure({
    code: 'B',
    name: 'Licencia provisional para bodegas',
    fee: { kind: 'free' },
    termDays: 2,
  }),
  procedure({
    code: 'C',
    name: 'Licencia de publicidad',
    fee: { kind: 'amount', soles: 50 },
    termDays: undefined,
    amendment: 'removed',
  }),
  procedure({
    code: 'D',
    name: 'Ébano licencia',
    topic: 'Otros',
    fee: { kind: 'unspecified' },
    termDays: 30,
  }),
]

const codes = (list: readonly Procedure[]) => list.map((p) => p.code)

describe('normalizeText', () => {
  it('removes accents and case', () => {
    expect(normalizeText('  Visación de PLANOS ')).toBe('visacion de planos')
  })
})

describe('searchProcedures', () => {
  it('sorts by name by default', () => {
    expect(codes(searchProcedures(LIST))).toEqual(['D', 'C', 'B', 'A'])
  })

  it('matches every word ignoring accents, in name, code or topic', () => {
    expect(codes(searchProcedures(LIST, { text: 'licencia bodegas' }))).toEqual(['B'])
    expect(codes(searchProcedures(LIST, { text: 'registro' }))).toEqual(['A'])
    expect(codes(searchProcedures(LIST, { text: 'ebano' }))).toEqual(['D'])
  })

  it('keeps relevance but moves removed procedures last when searching', () => {
    expect(codes(searchProcedures(LIST, { text: 'licencia' }))).toEqual(['B', 'D', 'C'])
  })

  it('filters by topic and hides removed procedures', () => {
    expect(codes(searchProcedures(LIST, { topic: 'Negocios y publicidad' }))).toEqual(['C', 'B'])
    expect(
      codes(searchProcedures(LIST, { topic: 'Negocios y publicidad', hideRemoved: true })),
    ).toEqual(['B'])
  })

  it('sorts by fee and by term', () => {
    expect(codes(searchProcedures(LIST, { order: 'cheapest' }))).toEqual(['B', 'D', 'C', 'A'])
    expect(codes(searchProcedures(LIST, { order: 'priciest' }))).toEqual(['A', 'C', 'B', 'D'])
    expect(codes(searchProcedures(LIST, { order: 'fastest' }))).toEqual(['A', 'B', 'D', 'C'])
  })
})

describe('summarizeTopics', () => {
  it('counts procedures per topic in presentation order', () => {
    const extra = procedure({ code: 'E', topic: 'Aaa tema nuevo' })
    expect(summarizeTopics([...LIST, extra])).toEqual([
      { name: 'Negocios y publicidad', count: 2 },
      { name: 'Registro civil y documentos', count: 1 },
      { name: 'Otros', count: 1 },
      { name: 'Aaa tema nuevo', count: 1 },
    ])
  })
})

describe('catalogFigures', () => {
  it('counts free and removed procedures and the range of fees', () => {
    const figures = catalogFigures([
      procedure({ fee: { kind: 'free' } }),
      procedure({ fee: { kind: 'amount', soles: 0.1 }, amendment: 'removed' }),
      procedure({ fee: { kind: 'amount', soles: 1627.9 } }),
      procedure({ fee: { kind: 'unspecified' }, amendment: 'modified' }),
    ])
    expect(figures).toEqual({ total: 4, free: 1, minFee: 0.1, maxFee: 1627.9, removed: 1 })
  })

  it('has no range when nothing has a fee', () => {
    expect(catalogFigures([procedure({ fee: { kind: 'free' } })])).toMatchObject({
      minFee: undefined,
      maxFee: undefined,
    })
  })
})

describe('pickProcedures', () => {
  it('returns the first current match per search without duplicates', () => {
    expect(
      codes(pickProcedures(LIST, ['bodegas', 'bodegas', 'ebano', 'publicidad', 'nada'])),
    ).toEqual(['B', 'D'])
  })
})

describe('BrowseProcedures', () => {
  it('loads the catalog once and finds by code', async () => {
    const load = vi.fn(() => Promise.resolve(LIST))
    const browse = new BrowseProcedures({ load })

    expect(await browse.find('C')).toBe(LIST[2])
    expect(await browse.find('Z')).toBeUndefined()
    expect(await browse.all()).toBe(LIST)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('retries after a failed load', async () => {
    const load = vi
      .fn<() => Promise<readonly Procedure[]>>()
      .mockRejectedValueOnce(new Error('sin red'))
      .mockResolvedValueOnce(LIST)
    const browse = new BrowseProcedures({ load })

    await expect(browse.all()).rejects.toThrow('sin red')
    expect(await browse.all()).toBe(LIST)
  })
})
