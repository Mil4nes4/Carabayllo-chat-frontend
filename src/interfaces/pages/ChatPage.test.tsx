import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { ChatError } from '@/domain'
import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

function setup() {
  const environment = createTestEnvironment()
  render(<App services={environment.services} />)
  return environment
}

async function ask(question: string) {
  await userEvent.type(screen.getByLabelText('Escribe tu consulta'), `${question}{Enter}`)
}

describe('ChatPage', () => {
  it('greets with suggested questions', () => {
    setup()

    expect(
      screen.getByRole('heading', { name: '¿En qué trámite te ayudamos hoy?' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(4)
  })

  it('sends a typed question and shows the answer with its sources', async () => {
    setup()

    await ask('¿Horario de atención?')

    const log = screen.getByRole('log', { name: 'Conversación' })
    expect(await within(log).findByText('Respuesta completa')).toBeInTheDocument()
    expect(within(log).getByText('¿Horario de atención?')).toBeInTheDocument()
    expect(within(log).getByText(/TUPA, pág\. 3/)).toBeInTheDocument()
  })

  it('sends a suggested question when it is picked', async () => {
    const { gateway } = setup()

    await userEvent.click(
      screen.getByRole('button', { name: '¿Cómo pago el impuesto predial de 2026?' }),
    )

    await waitFor(() => {
      expect(gateway.requests[0]?.question).toBe('¿Cómo pago el impuesto predial de 2026?')
    })
  })

  it('keeps Shift+Enter for new lines instead of sending', async () => {
    const { gateway } = setup()

    await userEvent.type(
      screen.getByLabelText('Escribe tu consulta'),
      'uno{Shift>}{Enter}{/Shift}dos',
    )

    expect(gateway.requests).toHaveLength(0)
    expect(screen.getByLabelText('Escribe tu consulta')).toHaveValue('uno\ndos')
  })

  it('disables sending an empty question', () => {
    setup()

    expect(screen.getByRole('button', { name: 'Enviar consulta' })).toBeDisabled()
  })

  it('shows an alert with a retry that recovers from a failure', async () => {
    const environment = setup()
    environment.gateway.chunks = []
    environment.gateway.streamError = new ChatError('service_unavailable', 'caído')

    await ask('Hola')
    expect(await screen.findByRole('alert')).toHaveTextContent('caído')

    environment.gateway.streamError = undefined
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Respuesta completa')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('rates an answer once', async () => {
    const { gateway } = setup()
    await ask('Hola')
    await screen.findByText('Respuesta completa')

    await userEvent.click(screen.getByRole('button', { name: '4 estrellas' }))

    expect(await screen.findByText('Gracias por tu calificación')).toBeInTheDocument()
    expect(gateway.ratings[0]?.stars).toBe(4)
    expect(screen.getByRole('button', { name: '5 estrellas' })).toBeDisabled()
  })

  it('lists the saved conversation and opens it later', async () => {
    const { gateway } = setup()
    await ask('Licencia de funcionamiento')
    const sidebar = screen.getByRole('complementary', { name: 'Historial de consultas' })
    const item = await within(sidebar).findByRole('button', {
      name: 'Licencia de funcionamiento',
    })

    gateway.history = [
      { id: 'u1', role: 'user', content: 'Licencia de funcionamiento', createdAt: new Date() },
      { id: 'a1', role: 'assistant', content: 'Requisitos guardados', createdAt: new Date() },
    ]
    await userEvent.click(screen.getByRole('button', { name: 'Nueva consulta' }))
    await userEvent.click(item)

    expect(await screen.findByText('Requisitos guardados')).toBeInTheDocument()
  })

  it('starts a new consultation from the sidebar', async () => {
    setup()
    await ask('Hola')
    await screen.findByText('Respuesta completa')

    await userEvent.click(screen.getByRole('button', { name: 'Nueva consulta' }))

    expect(
      screen.getByRole('heading', { name: '¿En qué trámite te ayudamos hoy?' }),
    ).toBeInTheDocument()
  })

  it('deletes a saved conversation', async () => {
    setup()
    await ask('Tema borrable')
    await userEvent.click(
      await screen.findByRole('button', { name: 'Eliminar consulta: Tema borrable' }),
    )

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Eliminar consulta: Tema borrable' }),
      ).not.toBeInTheDocument()
    })
  })

  it('focuses the question field on load', () => {
    setup()

    expect(screen.getByLabelText('Escribe tu consulta')).toHaveFocus()
  })

  it('closes the mobile history with Escape', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Abrir historial' }))
    expect(screen.getByRole('button', { name: 'Cerrar historial' })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    expect(screen.getByRole('complementary', { name: 'Historial de consultas' })).toHaveClass(
      'invisible',
    )
  })
})
