import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'

import { createContainer } from '@/container'
import { App } from '@/interfaces/App'

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.unstubAllGlobals()
})

function renderCatalog(fetch: typeof globalThis.fetch) {
  vi.stubGlobal('fetch', fetch)
  window.history.replaceState(null, '', '/fuentes')
  return render(<App services={createContainer({ VITE_API_URL: 'https://api.example.org' })} />)
}

it('opens the sources route, shows provenance and searches the catalog', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
  fetch
    .mockResolvedValueOnce(
      Response.json({
        items: [
          {
            title: 'Arbitrios 2026',
            provenance: {
              issuing_entity: 'Municipalidad de Carabayllo',
              norm_type: 'Ordenanza',
              norm_number: '519',
              validity_status: 'no_verificado',
              source_url: 'https://example.org/519',
            },
          },
        ],
        next_offset: 25,
      }),
    )
    .mockResolvedValueOnce(Response.json({ items: [], next_offset: null }))
  const user = userEvent.setup()
  renderCatalog(fetch)

  expect(await screen.findByRole('heading', { name: 'Arbitrios 2026' })).toBeVisible()
  expect(screen.getByText('Ordenanza 519')).toBeVisible()
  expect(screen.getByText('Vigencia no verificada')).toBeVisible()
  expect(screen.getByRole('link', { name: /Ver documento oficial/ })).toHaveAttribute(
    'href',
    'https://example.org/519',
  )
  expect(screen.getByRole('button', { name: 'Siguiente' })).toBeEnabled()

  await user.type(screen.getByRole('searchbox', { name: 'Buscar una fuente' }), 'licencia')
  await user.click(screen.getByRole('button', { name: 'Buscar' }))
  expect(await screen.findByText('No hay fuentes que coincidan con la búsqueda.')).toBeVisible()
  expect(fetch.mock.calls[1]?.[0]).toBe('https://api.example.org/documents?q=licencia&offset=0')
})

it('allows retry after an invalid catalog response', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
  fetch
    .mockResolvedValueOnce(Response.json({ items: 'invalid' }))
    .mockResolvedValueOnce(Response.json({ items: [], next_offset: null }))
  const user = userEvent.setup()
  renderCatalog(fetch)

  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar las fuentes.')
  await user.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByText('Aún no hay fuentes disponibles.')).toBeVisible()
})
