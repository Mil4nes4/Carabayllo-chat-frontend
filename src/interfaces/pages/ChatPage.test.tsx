import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ChatError } from '@/domain'
import { buildAnswer } from '@/application/testing/fakes'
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
      '¿Qué requisitos necesito para sacar la licencia de funcionamiento de una bodega?',
      '¿Qué necesito para casarme por civil en Carabayllo?',
      '¿Cuál es la multa por arrojar desmonte o basura en la vía pública?',
      '¿Cómo obtengo el certificado de inspección técnica de seguridad en edificaciones para mi local?',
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
    expect(within(log).getByRole('list', { name: 'Citas por documento' })).toHaveTextContent(
      'TUPA, pág. 3',
    )
  })

  it('sends a suggested question when it is picked', async () => {
    const { gateway } = setup()

    await userEvent.click(
      screen.getByRole('button', {
        name: '¿Cómo obtengo el certificado de inspección técnica de seguridad en edificaciones para mi local?',
      }),
    )

    await waitFor(() => {
      expect(gateway.requests[0]?.question).toBe(
        '¿Cómo obtengo el certificado de inspección técnica de seguridad en edificaciones para mi local?',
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
    // Tras el cambio, el foco queda en el último mensaje de la conversación abierta.
    const log = screen.getByRole('log', { name: 'Conversación' })
    await waitFor(() => {
      expect(log.contains(document.activeElement)).toBe(true)
    })
    expect(document.activeElement).toHaveTextContent('Requisitos guardados')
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
    const sources = await screen.findByRole('region', { name: 'Fuentes citadas' })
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

  it('opens on the photo collage when it comes from the home page arrow', async () => {
    const environment = createTestEnvironment()
    window.history.replaceState(null, '', '/preguntar')
    render(<App services={environment.services} />)

    expect(
      screen.getByRole('heading', { name: '¿Qué trámite necesitas hacer en la Municipalidad?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Muros de adobe de la huaca Con Con' }),
    ).toBeInTheDocument()
    const examples = screen.getByRole('list', { name: 'Preguntas de ejemplo' })
    expect(within(examples).getAllByRole('button')).toHaveLength(4)
    // Antes de preguntar no hay barra de consulta abajo: el campo es el del collage.
    expect(screen.getAllByLabelText('Escribe tu consulta')).toHaveLength(1)

    await userEvent.type(screen.getByLabelText('Escribe tu consulta'), 'Licencia{Enter}')

    expect(await screen.findByText('Respuesta completa')).toBeInTheDocument()
    expect(environment.gateway.requests[0]?.question).toBe('Licencia')
    expect(window.location.pathname).toBe('/chat')
    expect(
      screen.queryByRole('heading', { name: '¿Qué trámite necesitas hacer en la Municipalidad?' }),
    ).toBeNull()
    expect(screen.getByLabelText('Escribe tu consulta')).toHaveValue('')
  })

  it('keeps the plain greeting when the chat is opened directly', () => {
    setup()

    expect(screen.queryByRole('list', { name: 'Preguntas de ejemplo' })).toBeNull()
  })

  it('highlights the cited source when its citation is pressed', async () => {
    const environment = createTestEnvironment()
    environment.gateway.chunks = ['El costo es S/ 20 [2].']
    environment.gateway.answer = buildAnswer({
      text: 'El costo es S/ 20 [2].',
      sources: [
        { document: 'TUPA.pdf', page: 3 },
        { document: 'Ordenanza_535.pdf', page: 7 },
      ],
    })
    setup(environment)
    await ask('¿Costo?')

    const citation = await screen.findByRole('button', { name: 'Fuente 2' }, { timeout: 4000 })
    const sources = screen.getByRole('region', { name: 'Fuentes citadas' })
    const box = within(sources).getAllByRole('listitem')[1]
    expect(box).toHaveTextContent('Ordenanza 535')
    await userEvent.click(citation)

    expect(box).toHaveFocus()
    expect(box).toHaveAttribute('data-lit', 'true')
  })

  it('lists the sources of the visible answer in a side column on very wide screens', async () => {
    const media = vi.spyOn(window, 'matchMedia')
    const fallback = media.getMockImplementation()
    media.mockImplementation(
      (query: string) =>
        ({
          matches: query === '(min-width: 96rem)',
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    )
    try {
      setup()
      expect(screen.queryByRole('complementary', { name: /Fuentes de la respuesta/ })).toBeNull()

      await ask('¿Horario de atención?')

      const column = await screen.findByRole('complementary', {
        name: 'Fuentes de la respuesta en pantalla',
      })
      expect(column).toHaveTextContent('En la respuesta a «¿Horario de atención?»')
      expect(column).toHaveTextContent('TUPA')
    } finally {
      if (fallback) media.mockImplementation(fallback)
    }
  })

  it('hides and shows the history column on desktop', async () => {
    setup()
    const history = screen.getByRole('complementary', { name: 'Historial de consultas' })

    await userEvent.click(screen.getByRole('button', { name: 'Ocultar historial' }))
    expect(history).toHaveClass('md:hidden')

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar historial' }))
    expect(history).not.toHaveClass('md:hidden')
  })
})
