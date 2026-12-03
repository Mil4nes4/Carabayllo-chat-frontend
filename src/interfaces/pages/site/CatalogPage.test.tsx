import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { BrowseProcedures } from '@/application/browse-procedures'
import { SAMPLE_PROCEDURES } from '@/application/testing/fakes'
import type { Procedure } from '@/domain'
import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

/** Abre el catálogo con una carga que el test resuelve o rechaza cuando quiere. */
function renderCatalog() {
  const calls: { resolve: (list: readonly Procedure[]) => void; reject: (e: Error) => void }[] = []
  const load = vi.fn(
    () =>
      new Promise<readonly Procedure[]>((resolve, reject) => {
        calls.push({ resolve, reject })
      }),
  )
  const environment = createTestEnvironment()
  const services = { ...environment.services, browseProcedures: new BrowseProcedures({ load }) }
  window.history.replaceState(null, '', '/tramites')
  render(<App services={services} />)
  const last = () => {
    const call = calls[calls.length - 1]
    if (!call) throw new Error('no se pidió la carga')
    return call
  }
  return {
    load,
    resolve: (list: readonly Procedure[] = SAMPLE_PROCEDURES) =>
      act(async () => {
        last().resolve(list)
        await Promise.resolve()
      }),
    reject: () =>
      act(async () => {
        last().reject(new Error('sin red'))
        await Promise.resolve()
      }),
  }
}

describe('catalog states', () => {
  it('shows the searching drawing while loading and the rows when they arrive', async () => {
    const catalog = renderCatalog()

    const loading = screen.getByRole('status', { name: 'Cargando trámites' })
    expect(loading).toHaveTextContent('Buscando los trámites del TUPA')
    expect(loading.querySelector('svg.line-art')).not.toBeNull()

    await catalog.resolve()
    expect(await screen.findByText('4 trámites')).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'Cargando trámites' })).toBeNull()
    // Vienen de una carga real: las filas entran escalonadas.
    const rows = screen.getAllByRole('link', { name: /Costo/ })
    expect(rows[0]?.closest('ul')).toHaveClass('r9-rows-enter')
    expect(rows[0]).toHaveAttribute('data-cursor', 'Clic para abrir la ficha')
    expect(rows[0]).toHaveAttribute('data-cursor-icon', 'sheet')
    expect(rows[0]).toHaveClass('fx-light')
  })

  it('retries for real after an error and announces the result', async () => {
    const catalog = renderCatalog()
    await catalog.reject()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No se pudieron cargar los trámites')
    expect(alert.querySelector('svg.r9-failure-art')).not.toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(catalog.load).toHaveBeenCalledTimes(2)
    const busy = screen.getByRole('button', { name: 'Reintentando…' })
    expect(busy).toHaveAttribute('aria-busy', 'true')
    // Un segundo clic mientras carga no pide otra carga.
    await userEvent.click(busy)
    expect(catalog.load).toHaveBeenCalledTimes(2)

    await catalog.reject()
    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeEnabled()

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    await catalog.resolve()
    expect(await screen.findByText('4 trámites')).toBeInTheDocument()
    expect(screen.getByText('Trámites cargados.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('opens the empty drawer with suggestions that apply the search', async () => {
    const catalog = renderCatalog()
    await catalog.resolve()
    await screen.findByText('4 trámites')

    const searchbox = screen.getByRole('searchbox')
    await userEvent.type(searchbox, 'pesca')
    expect(await screen.findByRole('heading', { name: 'No encontramos trámites' })).toBeVisible()
    expect(document.querySelector('.la-cabinet .la-cabinet-drawer')).not.toBeNull()
    expect(
      screen.getByRole('link', { name: 'Preguntar al asistente por «pesca»' }),
    ).toHaveAttribute('href', '/chat?pregunta=pesca')

    // Solo se ofrecen las palabras que sí tienen trámites.
    const offers = within(screen.getByRole('group', { name: 'Probar con' }))
    expect(offers.queryByRole('button', { name: 'divorcio' })).toBeNull()
    await userEvent.click(offers.getByRole('button', { name: 'licencia' }))

    expect(searchbox).toHaveValue('licencia')
    expect(searchbox).toHaveFocus()
    expect(await screen.findByText('1 trámite para «licencia»')).toBeInTheDocument()
  })

  it('highlights what matches in the name, ignoring accents and case', async () => {
    const catalog = renderCatalog()
    await catalog.resolve()
    await screen.findByText('4 trámites')

    await userEvent.type(screen.getByRole('searchbox'), 'NUMERACION')
    await screen.findByText('1 trámite para «NUMERACION»')
    const marks = [...document.querySelectorAll('mark')].map((mark) => mark.textContent)
    expect(marks).toEqual(['numeración'])
  })
})
