import { render, screen, within } from '@testing-library/react'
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
    const topics = await screen.findByRole('list', { name: 'Temas del TUPA' })
    expect(within(topics).getByRole('link', { name: /Construcción/ })).toHaveAttribute(
      'href',
      '/tramites?tema=Construcci%C3%B3n',
    )
    expect(screen.getByRole('link', { name: 'Ver qué normas se usan' })).toHaveAttribute(
      'href',
      '/fuentes',
    )
  })

  it('ranks the most consulted procedures with their topic, cost and term', async () => {
    window.history.replaceState(null, '', '/')
    render(<App services={createTestEnvironment().services} />)

    const ranking = await screen.findByRole('list', { name: 'Trámites más consultados' })
    const [first] = within(ranking).getAllByRole('listitem')
    expect(first).toHaveTextContent('01')
    expect(first).toHaveTextContent(/Costo\s*Gratuito|Costo\s*S\//)
    expect(first).toHaveTextContent('Plazo')
    expect(first?.querySelector('svg')).not.toBeNull()
    // Los nombres largos se cortan con «…» a la vista: el texto completo queda en el globo.
    const link = within(ranking).getAllByRole('link')[0]
    const name = link?.querySelector('.popular-name')?.textContent
    expect(name).toBeTruthy()
    expect(link).toHaveAttribute('title', name)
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
