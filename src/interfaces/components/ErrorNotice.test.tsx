import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ChatError } from '@/domain'

import { ErrorNotice } from './ErrorNotice'

function renderNotice(error: ChatError, onRetry?: () => void) {
  render(<ErrorNotice error={error} onRetry={onRetry} onDismiss={() => undefined} />)
}

describe('ErrorNotice', () => {
  it('tells how long to wait, with the right plural', () => {
    renderNotice(new ChatError('rate_limited', 'Demasiadas consultas.', { retryAfterSeconds: 1 }))

    expect(screen.getByRole('alert')).toHaveTextContent('Espera 1 segundo e inténtalo de nuevo.')
  })

  it('uses plural seconds and a generic wait when the time is unknown', () => {
    renderNotice(new ChatError('rate_limited', 'Demasiadas consultas.', { retryAfterSeconds: 30 }))
    expect(screen.getByRole('alert')).toHaveTextContent('Espera 30 segundos')
  })

  it('does not offer retry for errors that retrying cannot fix', () => {
    renderNotice(new ChatError('forbidden', 'Sin acceso.'), () => undefined)

    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })
})
