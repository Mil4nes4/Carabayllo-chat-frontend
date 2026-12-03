import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

describe('how-to page', () => {
  it('tells the three steps only once (in the town tour) and keeps the limits and the invitation', () => {
    window.history.replaceState(null, '', '/como-usar')
    render(<App services={createTestEnvironment().services} />)

    // Los pasos están una sola vez: en el recorrido por el pueblo.
    expect(screen.getAllByText('Pregunta con tus palabras')).toHaveLength(1)
    expect(screen.getAllByText('Revisa las fuentes')).toHaveLength(1)
    expect(screen.queryByRole('heading', { name: 'Los tres pasos, en detalle' })).toBeNull()
    expect(screen.queryAllByRole('heading', { level: 3, name: /^Paso \d:/ })).toHaveLength(0)
    expect(document.querySelector('.tour .tour-steps')?.children).toHaveLength(3)

    const limits = screen.getByRole('region', { name: 'Lo que el asistente no hace' })
    expect(within(limits).getAllByRole('listitem')).toHaveLength(3)
    expect(limits.querySelector('.howto-x')).toHaveAttribute('aria-hidden', 'true')

    const invitation = screen.getByText('¿Listo para tu primera pregunta?').closest('div')
    if (!invitation) throw new Error('falta la invitación final')
    const ask = within(invitation).getByRole('link', { name: 'Preguntar al asistente' })
    expect(ask).toHaveAttribute('href', '/chat')
    expect(ask).toHaveClass('fx-magnet', 'fx-shine')
  })
})
