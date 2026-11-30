import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SourceList } from './SourceList'

describe('SourceList', () => {
  it('renders nothing without sources', () => {
    const { container } = render(<SourceList sources={[]} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('numbers the sources in the order received', () => {
    render(
      <SourceList
        sources={[
          { document: 'TUPA.pdf', page: 3 },
          { document: 'Ordenanza_12.pdf', page: 8 },
        ]}
      />,
    )

    const items = within(screen.getByRole('region', { name: 'Fuentes' })).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('[1]')
    expect(items[0]).toHaveTextContent('pág. 3')
    expect(items[1]).toHaveTextContent('[2]')
    expect(items[1]).toHaveTextContent('pág. 8')
  })
})
