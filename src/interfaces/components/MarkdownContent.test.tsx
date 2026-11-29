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

  it('blocks javascript: links', () => {
    render(<MarkdownContent>{'[clic](javascript:alert(1))'}</MarkdownContent>)

    const link = screen.queryByRole('link', { name: 'clic' })
    expect(link?.getAttribute('href') ?? '').not.toMatch(/^javascript:/i)
  })
})
