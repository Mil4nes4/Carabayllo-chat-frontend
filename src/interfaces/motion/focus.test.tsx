import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

import { focusScreenTitle } from './focus'

describe('focus after a screen change', () => {
  it('moves to the title of the new screen when the pressed link disappears', async () => {
    window.history.replaceState(null, '', '/')
    render(<App services={createTestEnvironment().services} />)

    const menu = screen.getByRole('navigation', { name: 'Sitio' })
    await userEvent.click(within(menu).getByRole('link', { name: 'Sedes y horarios' }))

    const title = screen.getByRole('heading', { level: 1, name: 'Sedes y horarios de atención' })
    expect(title).toHaveFocus()
    expect(title).toHaveAttribute('tabindex', '-1')
  })

  it('leaves the focus alone when it is still on a visible control', () => {
    render(
      <>
        <h1>Título</h1>
        <button type="button">Seguir</button>
      </>,
    )
    screen.getByRole('button').focus()
    expect(focusScreenTitle()).toBe(false)
    expect(screen.getByRole('button')).toHaveFocus()
  })
})
