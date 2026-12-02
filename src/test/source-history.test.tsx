import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'

import { createContainer } from '@/container'
import { App } from '@/interfaces/App'

const API = 'https://api.test'
const QUESTION = '¿Qué dice la ordenanza?'
const ANSWER = 'Consulta las referencias [1], [2], [3] y [4].'
const ORIGINAL = 'https://www.example.org/535.pdf'
const source = {
  document: 'Ordenanza_535.pdf',
  page: 2,
  provenance: {
    source_url: ORIGINAL,
    validity_status: 'no_verificado',
    published_at: '2025-12-30',
    retrieved_at: '2026-11-29',
    treatment: 'OCR',
  },
}
const sources = [source, source, { ...source, page: 7 }, { document: 'TUPA.pdf', page: 6 }]

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

it('reopens citations from saved conversation access with or without provenance', async () => {
  const fetchMock = vi.fn<typeof fetch>()
  fetchMock
    .mockResolvedValueOnce(
      new Response(
        'event: complete\ndata: ' +
          JSON.stringify({
            answer: ANSWER,
            sources,
            conversation_id: 'saved',
            message_id: 'reply',
            conversation_token: 'test-token',
          }) +
          '\n\n',
      ),
    )
    .mockResolvedValueOnce(
      Response.json([
        {
          id: 'reply',
          role: 'assistant',
          content: ANSWER,
          created_at: '2026-11-30T00:00:00Z',
          sources,
        },
      ]),
    )
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()

  async function expectCitations() {
    const section = await screen.findByRole('region', { name: 'Fuentes citadas' })
    const citations = within(section).getByRole('list', { name: 'Citas por documento' })
    expect(within(citations).getByRole('link', { name: /Fuentes 1, 2, 3/ })).toHaveAttribute(
      'href',
      ORIGINAL,
    )
    expect(citations).toHaveTextContent('Ordenanza 535, págs. 2, 7')
    expect(citations).not.toHaveTextContent('No verificada')
    expect(screen.getByText('Vigencia no verificada')).not.toBeVisible()
    expect(citations).toHaveTextContent('[4]')
    expect(citations).toHaveTextContent('TUPA, pág. 6')
    expect(citations).toHaveTextContent('Sin enlace oficial verificado')
    expect(screen.queryByRole('link', { name: 'Ver fuentes' })).not.toBeInTheDocument()
    await user.click(within(section).getByText('Ver el origen de las fuentes'))
    expect(within(section).getByText('30 de diciembre de 2025')).toBeVisible()
    expect(within(section).getByText(/reconocimiento óptico/)).toBeVisible()
  }

  window.history.replaceState(null, '', '/chat')
  const first = render(<App services={createContainer({ VITE_API_URL: API })} />)
  await user.type(screen.getByLabelText('Escribe tu consulta'), QUESTION + '{Enter}')
  await expectCitations()
  await screen.findByRole('button', { name: QUESTION })
  first.unmount()

  render(<App services={createContainer({ VITE_API_URL: API })} />)
  await user.click(await screen.findByRole('button', { name: QUESTION }))
  await expectCitations()
  const [url, init] = fetchMock.mock.calls[1] ?? []
  expect(url).toBe(API + '/conversations/saved?limit=50')
  expect(init?.headers).toMatchObject({ 'X-Conversation-Token': 'test-token' })
})
