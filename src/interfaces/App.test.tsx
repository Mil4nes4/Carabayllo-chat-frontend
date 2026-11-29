import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'

describe('App', () => {
  it('shows the application title', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Carabayllo Chat' })).toBeInTheDocument()
  })
})
