import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
        name: 'Pregunta lo que necesitas sobre tus trámites municipales',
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

  it('sends the question typed on the home page to the chat', async () => {
    const environment = createTestEnvironment()
    window.history.replaceState(null, '', '/')
    render(<App services={environment.services} />)

    await userEvent.type(
      screen.getByLabelText('Escribe tu pregunta'),
      '¿Qué necesito para una bodega?{Enter}',
    )

    expect(await screen.findByRole('log', { name: 'Conversación' })).toHaveTextContent(
      '¿Qué necesito para una bodega?',
    )
    expect(window.location.pathname).toBe('/chat')
    expect(window.location.search).toBe('')
    expect(environment.gateway.requests).toHaveLength(1)
  })

  it('shows a not found page for unknown paths', () => {
    renderAt('/no-existe')

    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument()
  })
})
