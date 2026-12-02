import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

describe('how-to page', () => {
  it('keeps the town tour and adds numbered steps, limits and a final invitation', () => {
    window.history.replaceState(null, '', '/como-usar')
    render(<App services={createTestEnvironment().services} />)

    expect(
      screen.getByRole('heading', { level: 3, name: 'Paso 1: Pregunta con tus palabras' }),
    ).toBeVisible()
    expect(screen.getAllByRole('heading', { level: 3, name: /^Paso \d:/ })).toHaveLength(3)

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
