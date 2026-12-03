import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

function renderAt(path: string) {
  window.history.replaceState(null, '', path)
  const environment = createTestEnvironment()
  render(<App services={environment.services} />)
}

describe('home header', () => {
  it('goes over the cover photos only on the home page', () => {
    renderAt('/')
    const header = document.querySelector('.site-header')
    expect(header).toHaveAttribute('data-home')
  })

  it('keeps its normal background on the other pages', () => {
    renderAt('/sedes')
    const header = document.querySelector('.site-header')
    expect(header).not.toHaveAttribute('data-home')
    expect(header).not.toHaveAttribute('data-over')
  })
})

describe('home cursor', () => {
  it('follows a fine pointer over the cover and takes a click to the assistant', () => {
    const media = vi.spyOn(window, 'matchMedia')
    const fallback = media.getMockImplementation()
    media.mockImplementation(
      (query: string) =>
        ({
          matches: query === '(hover: hover) and (pointer: fine)',
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    )
    try {
      renderAt('/')
      const cover = screen.getByRole('region', { name: /Tus trámites/ })
      expect(cover).toHaveAttribute('data-hero-cursor')
      const cursor = cover.querySelector('.hero-cursor')
      expect(cursor).toHaveAttribute('aria-hidden', 'true')

      fireEvent.pointerMove(cover, { pointerType: 'mouse', clientX: 300, clientY: 200 })
      expect(cursor).toHaveAttribute('data-shown')
      // Sobre los controles del carrusel vuelve el cursor normal.
      const pause = screen.getByRole('button', { name: 'Pausar fotos' })
      fireEvent.pointerMove(pause, { pointerType: 'mouse', clientX: 900, clientY: 600 })
      expect(cursor).not.toHaveAttribute('data-shown')
      fireEvent.click(pause)
      expect(window.location.pathname).toBe('/')

      // El enlace ámbar real sigue ahí, para el teclado.
      expect(
        screen.getByRole('link', { name: 'Ir al asistente para hacer tu pregunta' }),
      ).toBeVisible()
      fireEvent.click(cover.querySelector('h1') ?? cover)
      expect(window.location.pathname).toBe('/preguntar')
    } finally {
      if (fallback) media.mockImplementation(fallback)
    }
  })
})
