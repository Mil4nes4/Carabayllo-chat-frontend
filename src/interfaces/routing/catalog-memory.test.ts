import { afterEach, describe, expect, it } from 'vitest'

import { lastCatalog, rememberCatalog } from './catalog-memory'

afterEach(() => {
  window.sessionStorage.clear()
})

describe('catalog memory', () => {
  it('returns the whole catalog when nothing was saved', () => {
    expect(lastCatalog()).toEqual({ name: 'catalog' })
  })

  it('gives back the last catalog view with its topic, search, order and filter', () => {
    rememberCatalog({ name: 'catalog', topic: 'Tributos', query: 'arbitrios', order: 'cheapest' })
    rememberCatalog({ name: 'catalog', topic: 'Tributos', hideRemoved: true })
    expect(lastCatalog()).toEqual({ name: 'catalog', topic: 'Tributos', hideRemoved: true })
  })

  it('ignores a saved address that is not the catalog', () => {
    window.sessionStorage.setItem('carabayllo:catalogo', '/fuentes')
    expect(lastCatalog()).toEqual({ name: 'catalog' })
  })
})
