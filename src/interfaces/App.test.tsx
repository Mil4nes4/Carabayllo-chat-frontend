import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

function renderAt(path: string) {
  window.history.replaceState(null, '', path)
  return render(<App services={createTestEnvironment().services} />)
}

describe('App', () => {
  it('opens on the public home page', async () => {
    renderAt('/')

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Tus trámites, claros antes de salir de casa',
      }),
    ).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Construcción/ })).toHaveAttribute(
      'href',
      '/tramites?tema=Construcci%C3%B3n',
    )
    expect(screen.getByRole('link', { name: 'Ver las fuentes oficiales' })).toHaveAttribute(
      'href',
      '/fuentes',
    )
  })

  it('shows the municipality header and the history sidebar on /chat', async () => {
    renderAt('/chat')

    expect(screen.getByRole('heading', { name: 'Asistente de Carabayllo' })).toBeInTheDocument()
    expect(
      screen.getByRole('complementary', { name: 'Historial de consultas' }),
    ).toBeInTheDocument()
    expect(await screen.findByText(/Tus consultas aparecerán aquí/)).toBeInTheDocument()
  })

  it('points the home arrow to the start screen of the assistant', () => {
    renderAt('/')

    expect(
      screen.getByRole('link', { name: 'Ir al asistente para hacer tu pregunta' }),
    ).toHaveAttribute('href', '/preguntar')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('shows a not found page for unknown paths', () => {
    renderAt('/no-existe')

    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument()
  })
})
