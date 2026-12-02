import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { ChatError } from '@/domain'
import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

async function answerAndRate(stars: string, quality = true) {
  const environment = createTestEnvironment({ quality })
  window.history.replaceState(null, '', '/chat')
  render(<App services={environment.services} />)
  await userEvent.type(screen.getByLabelText('Escribe tu consulta'), 'Hola{Enter}')
  await screen.findByText('Respuesta completa')
  await userEvent.click(screen.getByRole('button', { name: stars }))
  await screen.findByText('Gracias por tu calificación')
  return environment
}

describe('¿Qué faltó?', () => {
  it('asks for a reason after a low rating and sends it', async () => {
    const { gateway } = await answerAndRate('1 estrella')

    const send = screen.getByRole('button', { name: 'Enviar' })
    expect(send).toBeDisabled()
    await userEvent.click(screen.getByLabelText('Dato desactualizado'))
    await userEvent.click(screen.getByLabelText('Comentario'))
    await userEvent.paste('El monto cambió')
    await userEvent.click(send)

    expect(await screen.findByText(/Gracias, lo revisaremos/)).toBeInTheDocument()
    expect(gateway.feedback).toEqual([
      { messageId: 'msg-1', feedback: { reason: 'outdated', comment: 'El monto cambió' } },
    ])
  })

  it('shows the error next to the form and keeps it open', async () => {
    const { gateway } = await answerAndRate('2 estrellas')
    gateway.feedbackError = new ChatError('message_not_found', 'La respuesta ya no existe.')

    await userEvent.click(screen.getByLabelText('Confuso'))
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('La respuesta ya no existe.')
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeEnabled()
  })

  it('does not ask after a good rating', async () => {
    await answerAndRate('3 estrellas')
    expect(screen.queryByText('¿Qué faltó?')).not.toBeInTheDocument()
  })

  it('stays hidden while the feature is off', async () => {
    await answerAndRate('1 estrella', false)
    expect(screen.queryByText('¿Qué faltó?')).not.toBeInTheDocument()
  })
})
