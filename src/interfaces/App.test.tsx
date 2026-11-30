import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

describe('App', () => {
  it('shows the municipality header and the history sidebar', async () => {
    render(<App services={createTestEnvironment().services} />)

    expect(screen.getByRole('heading', { name: 'Municipalidad de Carabayllo' })).toBeInTheDocument()
    expect(
      screen.getByRole('complementary', { name: 'Historial de consultas' }),
    ).toBeInTheDocument()
    expect(await screen.findByText(/Tus consultas aparecerán aquí/)).toBeInTheDocument()
  })
})
