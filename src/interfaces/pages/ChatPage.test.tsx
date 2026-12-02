import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { ChatError } from '@/domain'
import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

function setup(environment = createTestEnvironment()) {
  window.history.replaceState(null, '', '/chat')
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
      screen.getByRole('heading', { name: 'Hola, ¿en qué trámite puedo ayudarte?' }),
    ).toBeInTheDocument()
    for (const question of [
      '¿Qué es la licencia provisional de funcionamiento para bodegas?',
      '¿Qué servicios cubren los arbitrios municipales?',
      '¿Qué requisitos hay para el comercio ambulatorio?',
      '¿Cómo funciona la mesa de partes virtual de la Municipalidad?',
    ]) {
      expect(screen.getByRole('button', { name: question })).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: /certificado de numeración/i })).toBeNull()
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
      screen.getByRole('button', {
        name: '¿Cómo funciona la mesa de partes virtual de la Municipalidad?',
      }),
    )

    await waitFor(() => {
      expect(gateway.requests[0]?.question).toBe(
        '¿Cómo funciona la mesa de partes virtual de la Municipalidad?',
      )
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
      {
        id: 'u1',
        role: 'user',
        content: 'Licencia de funcionamiento',
        createdAt: new Date(),
        sources: [],
      },
      {
        id: 'a1',
        role: 'assistant',
        content: 'Requisitos guardados',
        createdAt: new Date(),
        sources: [],
      },
    ]
    await userEvent.click(screen.getByRole('button', { name: 'Nueva consulta' }))
    await userEvent.click(item)

    expect(await screen.findByText('Requisitos guardados')).toBeInTheDocument()
  })

  it('shows the numbered sources of a conversation reopened from the history', async () => {
    const { gateway } = setup()
    await ask('Licencia de funcionamiento')
    const sidebar = screen.getByRole('complementary', { name: 'Historial de consultas' })
    const item = await within(sidebar).findByRole('button', {
      name: 'Licencia de funcionamiento',
    })

    gateway.history = [
      {
        id: 'u1',
        role: 'user',
        content: 'Licencia de funcionamiento',
        createdAt: new Date(),
        sources: [],
      },
      {
        id: 'a1',
        role: 'assistant',
        content: 'Requisitos guardados',
        createdAt: new Date(),
        sources: [
          { document: 'TUPA.pdf', page: 3 },
          { document: 'Ordenanza.pdf', page: 9 },
        ],
      },
    ]
    await userEvent.click(screen.getByRole('button', { name: 'Nueva consulta' }))
    await userEvent.click(item)

    await screen.findByText('Requisitos guardados')
    const sources = await screen.findByRole('region', { name: 'Fuentes' })
    expect(sources).toHaveTextContent('[1]')
    expect(sources).toHaveTextContent('pág. 3')
    expect(sources).toHaveTextContent('[2]')
    expect(sources).toHaveTextContent('pág. 9')
  })

  it('starts a new consultation from the sidebar', async () => {
    setup()
    await ask('Hola')
    await screen.findByText('Respuesta completa')

    await userEvent.click(screen.getByRole('button', { name: 'Nueva consulta' }))

    expect(
      screen.getByRole('heading', { name: 'Hola, ¿en qué trámite puedo ayudarte?' }),
    ).toBeInTheDocument()
  })

  it('asks for confirmation before deleting a saved conversation', async () => {
    setup()
    await ask('Tema borrable')
    await userEvent.click(
      await screen.findByRole('button', { name: 'Eliminar consulta: Tema borrable' }),
    )

    expect(screen.getByText('¿Eliminar esta consulta?')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByRole('button', { name: 'Tema borrable' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar consulta: Tema borrable' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar eliminación' }))

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Tema borrable' })).not.toBeInTheDocument()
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

  it('blocks sending while a conversation is loading and ignores a stale load after "Nueva consulta"', async () => {
    const environment = createTestEnvironment()
    await environment.store.save({ id: 'old', token: 't', title: 'Vieja', updatedAt: new Date() })
    setup(environment)
    let release: () => void = () => undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    environment.gateway.getHistory = async () => {
      await gate
      return [
        {
          id: 'a1',
          role: 'assistant',
          content: 'Historial viejo',
          createdAt: new Date(),
          sources: [],
        },
      ]
    }
    await userEvent.click(await screen.findByRole('button', { name: 'Vieja' }))

    expect(screen.getByLabelText('Escribe tu consulta')).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Nueva consulta' }))
    release()
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(screen.queryByText('Historial viejo')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Hola, ¿en qué trámite puedo ayudarte?' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Escribe tu consulta')).toBeEnabled()
  })

  it('keeps partial text and flags it when the stream breaks mid-answer', async () => {
    const environment = setup()
    environment.gateway.chunks = ['Texto parcial']
    environment.gateway.streamError = new ChatError('service_unavailable', 'caído')

    await ask('Hola')

    expect(await screen.findByText('Texto parcial')).toBeInTheDocument()
    expect(screen.getByText(/La respuesta se interrumpió/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '4 estrellas' })).not.toBeInTheDocument()
  })

  it('shows a character counter near the limit', async () => {
    setup()

    await userEvent.click(screen.getByLabelText('Escribe tu consulta'))
    await userEvent.paste('a'.repeat(1850))

    expect(screen.getByText('150 caracteres restantes')).toBeInTheDocument()
  })

  it('moves focus into the history drawer and back to the menu button', async () => {
    setup()
    const menu = screen.getByRole('button', { name: 'Abrir historial' })

    await userEvent.click(menu)
    expect(screen.getByRole('button', { name: 'Cerrar historial' })).toHaveFocus()
    expect(menu).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{Escape}')
    expect(menu).toHaveFocus()
    expect(menu).toHaveAttribute('aria-expanded', 'false')
  })
})
