import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { Link } from './Link'
import { navigate, parseRoute, routeHref, useRoute, type Route } from './routes'

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('parseRoute', () => {
  it.each<[string, string, Route]>([
    ['/', '', { name: 'home' }],
    ['/chat', '', { name: 'chat' }],
    [
      '/chat/',
      '?pregunta=%C2%BFCu%C3%A1nto%20cuesta%3F',
      { name: 'chat', question: '¿Cuánto cuesta?' },
    ],
    ['/chat', '?pregunta=%20%20', { name: 'chat' }],
    ['/preguntar', '', { name: 'chat', start: true }],
    ['/tramites', '?tema=Tributos', { name: 'catalog', topic: 'Tributos' }],
    ['/tramites', '', { name: 'catalog' }],
    [
      '/tramites',
      '?tema=Tributos&buscar=arbitrios&orden=menor-plazo&ocultar=eliminados',
      {
        name: 'catalog',
        topic: 'Tributos',
        query: 'arbitrios',
        order: 'fastest',
        hideRemoved: true,
      },
    ],
    ['/tramites', '?buscar=%20&orden=raro&ocultar=no', { name: 'catalog' }],
    ['/tramites/PE1726971001', '', { name: 'procedure', code: 'PE1726971001' }],
    ['/sedes', '', { name: 'offices' }],
    ['/como-usar', '', { name: 'how-to' }],
    ['/vigencia', '', { name: 'validity' }],
    ['/fuentes', '', { name: 'sources' }],
    ['/no-existe', '', { name: 'not-found' }],
    ['/tramites/a/b', '', { name: 'not-found' }],
  ])('maps %s%s', (pathname, search, expected) => {
    expect(parseRoute(pathname, search)).toEqual(expected)
  })
})

describe('routeHref', () => {
  it('round-trips every route through its URL', () => {
    const routes: Route[] = [
      { name: 'home' },
      { name: 'chat' },
      { name: 'chat', start: true },
      { name: 'chat', question: '¿Qué necesito para una bodega?' },
      { name: 'catalog' },
      { name: 'catalog', topic: 'Negocios y publicidad' },
      { name: 'catalog', query: 'licencia de funcionamiento', order: 'cheapest' },
      { name: 'catalog', topic: 'Tributos', order: 'priciest', hideRemoved: true },
      { name: 'procedure', code: 'SE14617741' },
      { name: 'offices' },
      { name: 'how-to' },
      { name: 'validity' },
      { name: 'sources' },
    ]
    for (const route of routes) {
      const url = new URL(routeHref(route), 'https://example.com')
      expect(parseRoute(url.pathname, url.search)).toEqual(route)
    }
    expect(routeHref({ name: 'not-found' })).toBe('/404')
  })
})

describe('navigation', () => {
  it('updates the active route on navigate and on the back button', () => {
    const { result } = renderHook(() => useRoute())
    expect(result.current).toEqual({ name: 'home' })

    act(() => {
      navigate({ name: 'offices' })
    })
    expect(result.current).toEqual({ name: 'offices' })
    expect(window.location.pathname).toBe('/sedes')

    act(() => {
      navigate('/vigencia', { replace: true })
    })
    expect(result.current).toEqual({ name: 'validity' })

    act(() => {
      window.history.replaceState(null, '', '/como-usar')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(result.current).toEqual({ name: 'how-to' })
  })

  it('ignores navigation to the current location', () => {
    const before = window.history.length
    navigate({ name: 'home' })
    expect(window.history.length).toBe(before)
  })

  it('navigates in place when a link is clicked', async () => {
    const { result } = renderHook(() => useRoute())
    render(<Link to={{ name: 'catalog', topic: 'Tributos' }}>Tributos</Link>)

    const link = screen.getByRole('link', { name: 'Tributos' })
    expect(link).toHaveAttribute('href', '/tramites?tema=Tributos')

    await userEvent.click(link)
    expect(result.current).toEqual({ name: 'catalog', topic: 'Tributos' })
  })

  it('leaves modified clicks to the browser', () => {
    render(<Link to={{ name: 'offices' }}>Sedes</Link>)
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })
    screen.getByRole('link', { name: 'Sedes' }).dispatchEvent(event)
    expect(window.location.pathname).toBe('/')
  })
})
