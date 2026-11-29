import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './Button'
import { Chip } from './Chip'
import { IconButton } from './IconButton'
import { Skeleton } from './Skeleton'

describe('Button', () => {
  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button>Enviar</Button>)

    expect(screen.getByRole('button', { name: 'Enviar' })).toHaveAttribute('type', 'button')
  })

  it('calls onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Nueva consulta</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Nueva consulta' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Enviar
      </Button>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))

    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('IconButton', () => {
  it('exposes its label as the accessible name', () => {
    render(<IconButton label="Copiar respuesta" icon={<svg />} />)

    expect(screen.getByRole('button', { name: 'Copiar respuesta' })).toBeInTheDocument()
  })
})

describe('Chip', () => {
  it('renders plain text when there is no link', () => {
    render(<Chip>TUPA.pdf · pág. 3</Chip>)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('TUPA.pdf · pág. 3')).toBeInTheDocument()
  })

  it('renders a safe external link when href is given', () => {
    render(<Chip href="https://example.com/doc.pdf">Documento</Chip>)

    const link = screen.getByRole('link', { name: 'Documento' })
    expect(link).toHaveAttribute('href', 'https://example.com/doc.pdf')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')
  })
})

describe('Skeleton', () => {
  it('is hidden from assistive technology', () => {
    const { container } = render(<Skeleton className="h-4 w-24" />)

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
  })
})
