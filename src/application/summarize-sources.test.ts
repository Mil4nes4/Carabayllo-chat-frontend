import { describe, expect, it, vi } from 'vitest'

import type { CatalogDocument, DocumentCatalog, DocumentPage } from '@/domain'

import { groupByPortal, OTHER_PORTALS, SummarizeSourcePortals } from './summarize-sources'

function doc(sourceUrl: string | null): CatalogDocument {
  return {
    title: sourceUrl ?? 'Sin URL',
    provenance: {
      sourceUrl,
      issuingEntity: null,
      normType: null,
      normNumber: null,
      publishedAt: null,
      retrievedAt: null,
      validityStatus: null,
      treatment: null,
    },
  }
}

describe('groupByPortal', () => {
  it('counts documents per official portal, joining the hosts of the same group', () => {
    const summary = groupByPortal([
      doc('https://web.municarabayllo.gob.pe/transparencia/ordenanza-519.pdf'),
      doc('https://web.municarabayllo.gob.pe/tupa.pdf'),
      doc('https://www.gob.pe/institucion/x/normas-legales/1'),
      doc('https://cdn.www.gob.pe/uploads/document/file/2.pdf'),
      doc('https://busquedas.elperuano.pe/dispositivo/NL/3'),
      doc('https://www.muniate.gob.pe/ordenanza.pdf'),
      doc('https://sigrid.cenepred.gob.pe/docs/manual.pdf'),
    ])
    expect(summary.total).toBe(7)
    expect(summary.withoutUrl).toBe(0)
    expect(summary.portals.map(({ name, count }) => [name, count])).toEqual([
      ['Congreso, CENEPRED y otras municipalidades', 2],
      ['Plataforma del Estado (gob.pe)', 2],
      ['Portal de la Municipalidad de Carabayllo', 2],
      ['El Peruano, normas legales', 1],
    ])
    expect(summary.portals[1]?.sites).toEqual([
      { host: 'cdn.www.gob.pe', url: 'https://cdn.www.gob.pe/' },
      { host: 'www.gob.pe', url: 'https://www.gob.pe/' },
    ])
  })

  it('puts unknown hosts under «Otros portales del Estado», always last', () => {
    const summary = groupByPortal([
      doc('https://www.minam.gob.pe/a.pdf'),
      doc('https://www.minam.gob.pe/b.pdf'),
      doc('https://www.mef.gob.pe/c.pdf'),
      doc('https://busquedas.elperuano.pe/d'),
    ])
    expect(summary.portals.map(({ name }) => name)).toEqual([
      'El Peruano, normas legales',
      OTHER_PORTALS,
    ])
    expect(summary.portals[1]?.count).toBe(3)
    expect(summary.portals[1]?.sites.map(({ host }) => host)).toEqual([
      'www.mef.gob.pe',
      'www.minam.gob.pe',
    ])
  })

  it('leaves out documents without a readable source URL', () => {
    const summary = groupByPortal([
      doc(null),
      doc('no es una url'),
      doc('javascript:alert(1)'),
      { title: 'Sin procedencia', provenance: null },
      doc('HTTPS://WWW.SAT.GOB.PE/x'),
    ])
    expect(summary.withoutUrl).toBe(4)
    expect(summary.total).toBe(1)
    expect(summary.portals).toEqual([
      {
        name: 'SAT de Lima, ratificaciones de arbitrios',
        count: 1,
        sites: [{ host: 'www.sat.gob.pe', url: 'https://www.sat.gob.pe/' }],
      },
    ])
  })
})

describe('SummarizeSourcePortals', () => {
  it('walks every page of the catalog before grouping', async () => {
    const pages: Record<number, DocumentPage> = {
      0: { items: [doc('https://www.gob.pe/1')], nextOffset: 25 },
      25: { items: [doc('https://www.gob.pe/2')], nextOffset: 50 },
      50: { items: [doc('https://www.sat.gob.pe/3')], nextOffset: null },
    }
    const list = vi.fn<DocumentCatalog['list']>((_search, offset) =>
      Promise.resolve(pages[offset] ?? { items: [], nextOffset: null }),
    )
    const summary = await new SummarizeSourcePortals({ list }).execute(new AbortController().signal)
    expect(list.mock.calls.map(([search, offset]) => [search, offset])).toEqual([
      ['', 0],
      ['', 25],
      ['', 50],
    ])
    expect(summary.total).toBe(3)
    expect(summary.portals[0]).toMatchObject({ name: 'Plataforma del Estado (gob.pe)', count: 2 })
  })

  it('stops when the next offset does not advance', async () => {
    const list = vi.fn<DocumentCatalog['list']>(() =>
      Promise.resolve({ items: [doc('https://www.gob.pe/1')], nextOffset: 0 }),
    )
    const summary = await new SummarizeSourcePortals({ list }).execute(new AbortController().signal)
    expect(list).toHaveBeenCalledTimes(1)
    expect(summary.total).toBe(1)
  })

  it('propagates catalog errors', async () => {
    const list = vi.fn<DocumentCatalog['list']>(() => Promise.reject(new Error('caído')))
    await expect(
      new SummarizeSourcePortals({ list }).execute(new AbortController().signal),
    ).rejects.toThrow('caído')
  })
})
