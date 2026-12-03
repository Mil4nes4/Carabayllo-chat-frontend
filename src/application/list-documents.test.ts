import { describe, expect, it, vi } from 'vitest'

import type { DocumentCatalog, DocumentPage } from '@/domain'

import { ListDocuments } from './list-documents'

const page = (nextOffset: number | null): DocumentPage => ({ items: [], nextOffset })

describe('ListDocuments.pageOffsets', () => {
  it('follows next_offset to know where every page starts', async () => {
    const list = vi.fn<DocumentCatalog['list']>((_search, offset) =>
      Promise.resolve(page(offset < 50 ? offset + 25 : null)),
    )
    const offsets = await new ListDocuments({ list }).pageOffsets(
      'ordenanza',
      new AbortController().signal,
    )
    expect(offsets).toEqual([0, 25, 50])
    expect(list.mock.calls.map(([search]) => search)).toEqual([
      'ordenanza',
      'ordenanza',
      'ordenanza',
    ])
  })

  it('stops when next_offset does not move forward', async () => {
    const list = vi.fn<DocumentCatalog['list']>(() => Promise.resolve(page(0)))
    const offsets = await new ListDocuments({ list }).pageOffsets('', new AbortController().signal)
    expect(offsets).toEqual([0])
  })
})
