import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MarkdownContent } from './MarkdownContent'

describe('MarkdownContent', () => {
  it('renders lists', () => {
    render(<MarkdownContent>{'Requisitos:\n\n- DNI\n- Recibo de luz'}</MarkdownContent>)

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'DNI',
      'Recibo de luz',
    ])
  })

  it('renders GFM tables', () => {
    render(
      <MarkdownContent>{'| Tasa | Monto |\n| --- | --- |\n| Licencia | S/ 120 |'}</MarkdownContent>,
    )

    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Monto' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'S/ 120' })).toBeInTheDocument()
  })

  it('opens links in a new tab without leaking the opener', () => {
    render(<MarkdownContent>{'[Portal](https://www.municarabayllo.example)'}</MarkdownContent>)

    const link = screen.getByRole('link', { name: 'Portal' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')
  })

  it('does not interpret raw HTML', () => {
    const { container } = render(
      <MarkdownContent>
        {'Hola <script>alert(1)</script> <img src=x onerror=alert(1)>'}
      </MarkdownContent>,
    )

    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
  })

  it('does not load remote images', () => {
    const { container } = render(
      <MarkdownContent>{'![x](https://tracker.example/p.png)'}</MarkdownContent>,
    )

    expect(container.querySelector('img')).toBeNull()
  })

  it('keeps long code blocks scrollable inside the message', () => {
    const code = ['```', 'x'.repeat(300), '```'].join('\n')
    const { container } = render(<MarkdownContent>{code}</MarkdownContent>)

    expect(container.querySelector('pre')).toHaveClass('overflow-x-auto')
  })

  it('turns [n] citations into discreet references', () => {
    const { container } = render(
      <MarkdownContent>{'Paga en caja [1] o en línea [2].'}</MarkdownContent>,
    )

    const refs = container.querySelectorAll('sup[data-citation]')
    expect([...refs].map((ref) => ref.textContent)).toEqual(['[1]Fuente 1', '[2]Fuente 2'])
    expect(container.textContent).toContain('Paga en caja')
  })

  it('leaves [n] untouched inside code and links', () => {
    const { container } = render(
      <MarkdownContent>{'`a[1]` y [ver [2]](https://x.example)'}</MarkdownContent>,
    )

    expect(container.querySelector('sup')).toBeNull()
  })

  it('blocks javascript: links', () => {
    render(<MarkdownContent>{'[clic](javascript:alert(1))'}</MarkdownContent>)

    expect(screen.queryByRole('link', { name: 'clic' })).not.toBeInTheDocument()
    expect(screen.getByText('clic')).toBeInTheDocument()
  })
})
