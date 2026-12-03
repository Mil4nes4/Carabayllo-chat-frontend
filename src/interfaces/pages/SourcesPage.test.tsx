import { render, screen, within } from '@testing-library/react'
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

const ARBITRIOS = {
  title: 'Arbitrios 2026',
  provenance: {
    issuing_entity: 'Municipalidad de Carabayllo',
    norm_type: 'Ordenanza',
    norm_number: '519',
    validity_status: 'no_verificado',
    source_url: 'https://example.org/519',
  },
}

/** Responde según la URL pedida: la lista y el resumen de portales piden las mismas páginas. */
function routed(pages: Record<string, unknown>): ReturnType<typeof vi.fn<typeof globalThis.fetch>> {
  return vi.fn<typeof globalThis.fetch>((input) => {
    const url = new URL(input instanceof Request ? input.url : input)
    const key = `${url.searchParams.get('q') ?? ''}@${url.searchParams.get('offset') ?? ''}`
    return Promise.resolve(Response.json(pages[key] ?? { items: [], next_offset: null }))
  })
}

it('opens the sources route, shows provenance and searches the catalog', async () => {
  const fetch = routed({ '@0': { items: [ARBITRIOS], next_offset: 25 } })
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
  // Cada documento es un expediente con la pestaña del tipo de norma y un sello de vigencia.
  const sheet = screen.getByRole('heading', { name: 'Arbitrios 2026' }).closest('li')
  expect(sheet?.querySelector('.dossier-tab')).toHaveTextContent('Ordenanza')
  expect(sheet?.querySelector('.dossier-stamp')).toHaveTextContent('Sin verificar')

  await user.type(screen.getByRole('searchbox', { name: 'Buscar una fuente' }), 'licencia')
  await user.click(screen.getByRole('button', { name: 'Buscar' }))
  expect(await screen.findByText('No hay fuentes que coincidan con la búsqueda.')).toBeVisible()
  expect(
    fetch.mock.calls.map(([url]) => (url instanceof Request ? url.url : url.toString())),
  ).toContain('https://api.example.org/documents?q=licencia&offset=0')
})

it('numbers the pages, marks the current one and jumps to any page', async () => {
  const doc = (title: string) => ({ title, provenance: null })
  const fetch = routed({
    '@0': { items: [doc('Primera')], next_offset: 25 },
    '@25': { items: [doc('Segunda')], next_offset: 50 },
    '@50': { items: [doc('Tercera')], next_offset: null },
  })
  const user = userEvent.setup()
  renderCatalog(fetch)

  const nav = await screen.findByRole('navigation', { name: 'Paginación de fuentes' })
  const first = await within(nav).findByRole('button', { name: 'Página 1' })
  expect(within(nav).getByRole('list', { name: '3 páginas' })).toBeVisible()
  expect(first).toHaveAttribute('aria-current', 'page')
  expect(within(nav).getByRole('button', { name: 'Página 3' })).not.toHaveAttribute('aria-current')
  expect(within(nav).getByRole('button', { name: 'Anterior' })).toBeDisabled()

  await user.click(within(nav).getByRole('button', { name: 'Página 3' }))
  expect(await screen.findByRole('heading', { name: 'Tercera' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Página 3' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()

  await user.click(screen.getByRole('button', { name: 'Anterior' }))
  expect(await screen.findByRole('heading', { name: 'Segunda' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page')
})

it('allows retry after an invalid catalog response', async () => {
  let broken = true
  const fetch = vi.fn<typeof globalThis.fetch>(() =>
    Promise.resolve(
      Response.json(broken ? { items: 'invalid' } : { items: [], next_offset: null }),
    ),
  )
  const user = userEvent.setup()
  renderCatalog(fetch)

  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar las fuentes.')
  // Si el resumen de portales falla, la sección no se muestra y la lista sigue disponible.
  expect(
    screen.queryByRole('heading', { name: '¿De dónde salen estos documentos?' }),
  ).not.toBeInTheDocument()
  broken = false
  await user.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByText('Aún no hay fuentes disponibles.')).toBeVisible()
})

it('counts the documents of each official portal across every page', async () => {
  const doc = (title: string, url: string) => ({ title, provenance: { source_url: url } })
  const fetch = routed({
    '@0': {
      items: [
        doc('TUPA', 'https://web.municarabayllo.gob.pe/tupa.pdf'),
        doc('Ordenanza 505', 'https://web.municarabayllo.gob.pe/505.pdf'),
        doc('Ley 27972', 'https://busquedas.elperuano.pe/dispositivo/1'),
      ],
      next_offset: 3,
    },
    '@3': {
      items: [
        doc('Guía', 'https://cdn.www.gob.pe/uploads/guia.pdf'),
        doc('Informe', 'https://www.minam.gob.pe/informe.pdf'),
      ],
      next_offset: null,
    },
  })
  renderCatalog(fetch)

  const section = await screen.findByRole('region', { name: '¿De dónde salen estos documentos?' })
  expect(
    within(section).getByText('Cada documento indica la URL oficial de la que se obtuvo.'),
  ).toBeVisible()
  expect(await within(section).findByText('Portal de la Municipalidad de Carabayllo')).toBeVisible()
  expect(within(section).getByText('Otros portales del Estado')).toBeVisible()
  expect(within(section).getByText('5 documentos con URL oficial.')).toBeVisible()
  const link = within(section).getByRole('link', { name: /web\.municarabayllo\.gob\.pe/ })
  expect(link).toHaveAttribute('href', 'https://web.municarabayllo.gob.pe/')
  expect(link).toHaveAttribute('rel', 'noopener')
  expect(link).toHaveAttribute('target', '_blank')
  expect(
    within(section).getByText('Portal de la Municipalidad de Carabayllo').parentElement,
  ).toHaveTextContent(/2\s*documentos/)
})
