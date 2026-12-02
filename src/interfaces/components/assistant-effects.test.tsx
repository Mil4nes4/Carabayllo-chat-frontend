import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ChatError } from '@/domain'
import { MotionProvider } from '@/interfaces/fx/MotionProvider'

import { ErrorNotice } from './ErrorNotice'
import { MarkdownContent } from './MarkdownContent'
import { StarRating } from './StarRating'
import { ThinkingCard } from './ThinkingCard'

const wrap = (ui: ReactNode) => <MotionProvider>{ui}</MotionProvider>

afterEach(() => {
  vi.useRealTimers()
})

describe('words arriving from the stream', () => {
  it('puts each delta in the DOM at once, wrapping only the words of the last block', () => {
    const { container, rerender } = render(
      <MarkdownContent animateTail>{'Primer párrafo.\n\nLa licencia'}</MarkdownContent>,
    )
    const first = container.querySelector('.word-in')
    expect(first).toHaveTextContent('La')
    // El párrafo anterior queda como texto normal.
    expect(screen.getByText('Primer párrafo.').querySelector('.word-in')).toBeNull()

    rerender(
      <MarkdownContent animateTail>
        {'Primer párrafo.\n\nLa licencia cuesta S/ 232.40 [1]'}
      </MarkdownContent>,
    )

    // Sin esperar: el texto nuevo ya está completo en el DOM.
    expect(container).toHaveTextContent('La licencia cuesta S/ 232.40')
    expect([...container.querySelectorAll('.word-in')].map((word) => word.textContent)).toEqual([
      'La',
      'licencia',
      'cuesta',
      'S/',
      '232.40',
    ])
    // Las palabras que ya estaban no se vuelven a montar (no repiten su entrada).
    expect(container.querySelector('.word-in')).toBe(first)
    // La cita sigue siendo un botón, no una palabra animada.
    expect(screen.getByRole('button', { name: 'Fuente 1' })).toBeInTheDocument()
  })

  it('leaves the finished answer as plain text', () => {
    const { container } = render(<MarkdownContent>{'La licencia **cuesta** poco'}</MarkdownContent>)
    expect(container.querySelector('.word-in')).toBeNull()
    expect(container).toHaveTextContent('La licencia cuesta poco')
  })
})

describe('StarRating', () => {
  it('previews the rating under the cursor or the focus', () => {
    render(wrap(<StarRating value={undefined} onRate={() => undefined} />))
    const group = screen.getByRole('group', { name: 'Califica esta respuesta' })
    expect(within(group).getByText('Califica la respuesta')).toBeInTheDocument()

    fireEvent.pointerEnter(screen.getByRole('button', { name: '4 estrellas' }))
    expect(within(group).getByText('4 de 5 · Buena')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '4 estrellas' })).toHaveAttribute('data-preview')
    expect(screen.getByRole('button', { name: '5 estrellas' })).not.toHaveAttribute('data-preview')

    fireEvent.focus(screen.getByRole('button', { name: '1 estrella' }))
    expect(within(group).getByText('1 de 5 · Mala')).toBeInTheDocument()
  })

  it('pops the chosen stars with sparks and thanks', () => {
    const { rerender, container } = render(
      wrap(<StarRating value={undefined} onRate={() => undefined} />),
    )
    rerender(wrap(<StarRating value={2} onRate={() => undefined} />))

    expect(screen.getByText('Gracias por tu calificación')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Calificaste con 2 de 5.')
    expect(container.querySelectorAll('[data-pop]')).toHaveLength(2)
    expect(container.querySelectorAll('.star-sparks i')).toHaveLength(6)
    expect(screen.getByRole('button', { name: '2 estrellas' })).toBeDisabled()
  })
})

describe('ThinkingCard', () => {
  it('rotates phrases and tells when the wait is long', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    render(wrap(<ThinkingCard />))
    const card = screen.getByRole('status')
    expect(card).toHaveTextContent('Buscando en los documentos de la Municipalidad')
    expect(card).toHaveTextContent('Suele tardar unos segundos.')
    expect(card).not.toHaveAttribute('data-slow')

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(card).toHaveTextContent('Revisando el TUPA y las ordenanzas…')

    // Cada cambio programa el siguiente: se avanza de frase en frase hasta los 12 s.
    for (let step = 0; step < 5; step += 1) {
      act(() => {
        vi.advanceTimersByTime(2000)
      })
    }
    expect(card).toHaveAttribute('data-slow')
    expect(card).toHaveTextContent('Está tardando más de lo normal.')
  })
})

describe('ErrorNotice countdown', () => {
  it('counts the default 8 s down and then allows retrying', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] })
    render(
      <ErrorNotice
        error={new ChatError('rate_limited', 'Hiciste demasiadas consultas seguidas.')}
        onRetry={() => undefined}
        onDismiss={() => undefined}
      />,
    )
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Espera 8 segundos e inténtalo de nuevo.')
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeDisabled()
    expect(alert.querySelector('.wait-ring b')).toHaveTextContent('8')

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(alert.querySelector('.wait-ring b')).toHaveTextContent('5')

    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(alert).toHaveTextContent('Ya puedes volver a intentarlo.')
    expect(alert.querySelector('.wait-ring')).toBeNull()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled()
  })

  it('uses the wait the backend asked for', () => {
    render(
      <ErrorNotice
        error={new ChatError('rate_limited', 'Demasiadas.', { retryAfterSeconds: 30 })}
        onRetry={() => undefined}
        onDismiss={() => undefined}
      />,
    )
    expect(screen.getByRole('alert').querySelector('.wait-ring b')).toHaveTextContent('30')
  })

  it('offers retrying a connection error right away', () => {
    render(
      <ErrorNotice
        error={new ChatError('network', 'No se pudo conectar con el servidor.')}
        onRetry={() => undefined}
        onDismiss={() => undefined}
      />,
    )
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled()
    expect(screen.getByRole('alert').querySelector('.wait-ring')).toBeNull()
  })
})
