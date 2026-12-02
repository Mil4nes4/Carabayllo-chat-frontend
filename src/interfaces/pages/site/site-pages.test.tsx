import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { BrowseProcedures } from '@/application/browse-procedures'
import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

function renderAt(path: string, environment = createTestEnvironment()) {
  window.history.replaceState(null, '', path)
  render(<App services={environment.services} />)
  return environment
}

describe('catalog page', () => {
  it('lists, filters by topic and searches procedures', async () => {
    renderAt('/tramites')

    expect(await screen.findByText('4 trámites')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Todos los trámites' })).toBeVisible()
    const removed = screen.getByText('eliminados por la Ord. 535').closest('div')
    if (!removed) throw new Error('falta la cifra de eliminados')
    expect(within(removed).getByRole('definition')).toHaveTextContent(/^1$/)

    await userEvent.click(screen.getByRole('button', { name: /Construcción/ }))
    expect(screen.getByRole('heading', { level: 1, name: 'Construcción' })).toBeVisible()
    // El dibujo del tema se traza en grande, en bucle, en la cabecera.
    expect(document.querySelector('.page-banner-art svg.draw-loop')).not.toBeNull()
    expect(window.location.search).toBe('?tema=Construcci%C3%B3n')
    expect(screen.getByText('1 trámite en «Construcción»')).toBeInTheDocument()
    expect(screen.getByText('Modificado por la Ord. 535')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Todos/ }))
    await userEvent.type(screen.getByRole('searchbox'), 'matrimonio')
    expect(await screen.findByText('1 trámite para «matrimonio»')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Matrimonio civil/ })).toHaveAttribute(
      'href',
      '/tramites/PA0002',
    )
  })

  it('hides removed procedures and sorts by fee', async () => {
    renderAt('/tramites')
    await screen.findByText('4 trámites')

    await userEvent.click(screen.getByLabelText('Ocultar eliminados por la Ord. 535'))
    expect(screen.getByText('3 trámites')).toBeInTheDocument()

    await userEvent.selectOptions(screen.getByLabelText('Ordenar'), 'priciest')
    const names = screen.getAllByRole('link', { name: /Costo/ }).map((link) => link.textContent)
    expect(names[0]).toContain('Matrimonio civil')
  })

  it('offers the assistant when nothing matches', async () => {
    renderAt('/tramites')
    await screen.findByText('4 trámites')
    await userEvent.type(screen.getByRole('searchbox'), 'licencia de pesca')

    expect(await screen.findByRole('heading', { name: 'No encontramos trámites' })).toBeVisible()
    const links = screen.getAllByRole('link', { name: /^Preguntar al asistente$/ })
    expect(links.map((link) => link.getAttribute('href'))).toContain(
      '/chat?pregunta=licencia+de+pesca',
    )
  })

  it('lets the person retry when the data fails to load', async () => {
    const environment = createTestEnvironment()
    const load = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValue([])
    const services = { ...environment.services, browseProcedures: new BrowseProcedures({ load }) }
    window.history.replaceState(null, '', '/tramites')
    render(<App services={services} />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('0 trámites')).toBeInTheDocument()
  })
})

describe('procedure page', () => {
  it('shows the facts, keeps the checklist and asks the assistant', async () => {
    renderAt('/tramites/PA0001')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Licencia provisional de funcionamiento para bodegas',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Gratuito')).toBeInTheDocument()
    expect(screen.getByText('2 días hábiles')).toBeInTheDocument()

    const list = screen.getByRole('region', { name: 'Lista para llevar' })
    await userEvent.click(within(list).getByLabelText('Copia del DNI'))
    expect(within(list).getByText('1 de 2 listos')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('carabayllo-chat:checklist:PA0001') ?? '')).toEqual([
      false,
      true,
    ])

    expect(
      screen.getByRole('link', { name: 'Preguntar al asistente sobre este trámite' }),
    ).toHaveAttribute('href', expect.stringContaining('/chat?pregunta='))
  })

  it('warns about procedures removed by Ordinance 535', async () => {
    renderAt('/tramites/PA0003')
    expect(await screen.findByRole('note')).toHaveTextContent('dispone eliminar este trámite')
    expect(screen.getByText('Duplicado de sticker vehicular', { selector: 'h1' })).toBeVisible()
  })

  it('shows a not found message for unknown codes', async () => {
    renderAt('/tramites/NOEXISTE')
    expect(await screen.findByRole('heading', { name: 'No encontramos ese trámite' })).toBeVisible()
  })
})

describe('reference pages', () => {
  it.each([
    ['/sedes', 'Sedes y horarios de atención'],
    ['/como-usar', 'Cómo usar el asistente'],
    ['/vigencia', '¿Qué significa la vigencia de una fuente?'],
  ])('renders %s', (path, title) => {
    renderAt(path)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Sitio' })).toBeInTheDocument()
  })

  it('shows each office over a photo, or over a drawn backdrop when there is none', () => {
    renderAt('/sedes')
    expect(
      screen.getByRole('img', { name: 'Edificio del Palacio Municipal de Carabayllo' }),
    ).toBeVisible()
    const stadium = screen
      .getByRole('heading', { name: 'Estadio Ricardo Palma' })
      .closest('article')
    expect(stadium?.querySelector('.office-card-pattern svg')).not.toBeNull()
    expect(screen.getByRole('navigation', { name: 'Ruta' })).toHaveTextContent('Inicio')
  })

  it('shows a live clock, the next opening change and clear contact actions for the offices', () => {
    renderAt('/sedes')
    expect(screen.getAllByRole('img', { name: /^Hora actual: \d{2}:\d{2}$/ })).toHaveLength(2)
    expect(screen.getAllByText(/^(Cierra en|Abre (hoy|mañana|el))/).length).toBeGreaterThan(0)
    const actions = screen.getByRole('list', { name: 'Otras formas de atención' })
    expect(within(actions).getByRole('link', { name: /Central telefónica/ })).toHaveAttribute(
      'href',
      'tel:+5117170500',
    )
    expect(within(actions).getByRole('link', { name: /Correo de mesa de partes/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:/),
    )
    expect(within(actions).getByRole('link', { name: /Mesa de partes virtual/ })).toHaveAttribute(
      'target',
      '_blank',
    )
  })

  it('links the sources page from the menu and marks it as current', () => {
    renderAt('/fuentes')
    const link = within(screen.getByRole('navigation', { name: 'Sitio' })).getByRole('link', {
      name: 'Fuentes',
    })
    expect(link).toHaveAttribute('href', '/fuentes')
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  it('marks the current section in the menu', () => {
    renderAt('/sedes')
    expect(
      within(screen.getByRole('navigation', { name: 'Sitio' })).getByRole('link', {
        name: 'Sedes y horarios',
      }),
    ).toHaveAttribute('aria-current', 'page')
  })
})

describe('site chrome', () => {
  it('opens the menu for narrow screens and closes it with Escape or a link', async () => {
    renderAt('/sedes')
    const toggle = screen.getByRole('button', { name: 'Menú' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'menu-sitio')
    expect(screen.queryByRole('navigation', { name: 'Menú' })).not.toBeInTheDocument()

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const menu = screen.getByRole('navigation', { name: 'Menú' })
    expect(within(menu).getByRole('link', { name: 'Sedes y horarios' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(menu).getByRole('link', { name: 'Vigencia de las normas' })).toHaveAttribute(
      'href',
      '/vigencia',
    )

    await userEvent.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()

    await userEvent.click(toggle)
    await userEvent.click(
      within(screen.getByRole('navigation', { name: 'Menú' })).getByRole('link', {
        name: 'Fuentes',
      }),
    )
    expect(window.location.pathname).toBe('/fuentes')
    expect(screen.getByRole('button', { name: 'Menú' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes the menu when tapping outside it', async () => {
    renderAt('/sedes')
    const toggle = screen.getByRole('button', { name: 'Menú' })
    await userEvent.click(toggle)
    await userEvent.click(screen.getByRole('main'))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('cycles the font size and remembers it', async () => {
    renderAt('/sedes')
    await userEvent.click(screen.getByRole('button', { name: /Tamaño de letra: 100 %/ }))
    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1.125')
    expect(localStorage.getItem('carabayllo-chat:font-scale')).toBe('1')
  })

  it('shows a banner while offline', () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    renderAt('/sedes')
    expect(screen.getByRole('status')).toHaveTextContent('Sin conexión.')

    online.mockReturnValue(true)
    act(() => {
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.queryByText('Sin conexión.')).not.toBeInTheDocument()
    online.mockRestore()
  })
})
