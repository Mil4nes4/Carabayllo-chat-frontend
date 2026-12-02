import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

function renderValidity() {
  window.history.replaceState(null, '', '/vigencia')
  render(<App services={createTestEnvironment().services} />)
  const slider = screen.getByRole('slider', { name: 'Momento de la línea de tiempo' })
  const legend = slider.closest('figure')?.querySelector('[aria-live="polite"]')
  if (!(legend instanceof HTMLElement)) throw new Error('falta la leyenda')
  return { slider, legend }
}

describe('validity timeline', () => {
  it('shows the final step without motion and moves with the slider', () => {
    const { slider, legend } = renderValidity()
    // Sin movimiento (jsdom no anima) no se reproduce: queda en «Cuando se confirme».
    expect(slider).toHaveValue('3')
    expect(legend).toHaveTextContent('Cuando se confirme (aún no ocurre): la 530 pasará')
    expect(screen.getByRole('img', { name: /Ordenanza 530: derogada/ })).toBeInTheDocument()

    fireEvent.change(slider, { target: { value: '0' } })
    expect(legend).toHaveTextContent('2024. Se publica el TUPA (Ordenanza 505-2024/MDC).')
    expect(slider).toHaveAttribute('aria-valuetext', '2024: se publica el TUPA')
    expect(screen.getByRole('img', { name: 'Línea de tiempo. TUPA 2024: vigente.' })).toBeVisible()
  })

  it('jumps to a moment with its button and plays or pauses', async () => {
    const { slider, legend } = renderValidity()
    const moments = screen.getByRole('group', { name: 'Ir a un momento' })

    const july = within(moments).getByRole('button', { name: 'Julio 2026' })
    await userEvent.click(july)
    expect(july).toHaveAttribute('aria-pressed', 'true')
    expect(slider).toHaveValue('2')
    expect(legend).toHaveTextContent('Julio de 2026. La Ordenanza 535 modifica el TUPA')
    expect(
      screen.getByRole('img', { name: /deja sin efecto la 530 \(por verificar\)/ }),
    ).toBeVisible()

    await userEvent.click(within(moments).getByRole('button', { name: 'Cuando se confirme' }))
    // Desde el final, Reproducir vuelve a empezar en 2024.
    await userEvent.click(screen.getByRole('button', { name: 'Reproducir' }))
    expect(legend).toHaveTextContent('2024.')
    await userEvent.click(screen.getByRole('button', { name: 'Pausar' }))
    expect(screen.getByRole('button', { name: 'Reproducir' })).toBeInTheDocument()
  })
})
