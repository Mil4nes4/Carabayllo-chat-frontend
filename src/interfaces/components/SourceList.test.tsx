import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import type { Provenance } from '@/domain'
import { formatProvenanceDate } from '@/interfaces/chat/provenance-format'

import { SourceList } from './SourceList'

const PROVENANCE: Provenance = {
  sourceUrl: 'https://example.org/519.pdf',
  issuingEntity: 'Municipalidad Distrital de Carabayllo',
  normType: 'Ordenanza municipal',
  normNumber: '519-MDC',
  publishedAt: '2025-12-30',
  retrievedAt: '2026-11-29',
  validityStatus: 'no_verificado',
  treatment: 'OCR',
}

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

  it('groups matching documents while retaining citation numbers and unique pages', () => {
    render(
      <SourceList
        sources={[
          { document: 'TUPA.pdf', page: 3 },
          { document: 'Ordenanza.pdf', page: 8 },
          { document: 'TUPA.pdf', page: 5, provenance: PROVENANCE },
          { document: 'TUPA.pdf', page: 3, provenance: PROVENANCE },
        ]}
      />,
    )

    const items = within(screen.getByRole('list', { name: 'Citas por documento' })).getAllByRole(
      'listitem',
    )
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('[1, 3, 4]')
    expect(items[0]).toHaveTextContent('págs. 3, 5')
    expect(items[1]).toHaveTextContent('[2]')
    expect(screen.getByText('No verificada')).toBeVisible()
    expect(screen.getAllByRole('link', { name: 'Ver fuentes' })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Ver fuentes' })).toHaveAttribute(
      'href',
      '#' + screen.getByRole('region', { name: 'Fuentes' }).id,
    )
  })

  it.each([
    ['vigente', 'Vigente', false],
    ['desplazada', 'Desplazada', true],
    ['derogada', 'Derogada', true],
  ] as const)(
    'shows the %s badge and warns only when appropriate',
    (validityStatus, label, warn) => {
      render(
        <SourceList
          sources={[
            { document: 'TUPA.pdf', page: 3, provenance: { ...PROVENANCE, validityStatus } },
          ]}
        />,
      )

      const citations = screen.getByRole('list', { name: 'Citas por documento' })
      expect(within(citations).getByText(label)).toBeVisible()
      expect(Boolean(screen.queryByRole('link', { name: 'Ver fuentes' }))).toBe(warn)
    },
  )

  it('links a source to its official document when the provenance has a URL', () => {
    render(
      <SourceList
        sources={[
          { document: 'Ordenanza_519.pdf', page: 1, provenance: PROVENANCE },
          { document: 'TUPA.pdf', page: 3 },
        ]}
      />,
    )

    const link = screen.getByRole('link', { name: /Fuente 1/ })
    expect(link).toHaveAttribute('href', 'https://example.org/519.pdf')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'))
    expect(link).toHaveAccessibleName(/Sitio externo.*pestaña nueva/)
    expect(screen.queryByRole('link', { name: /Fuente 2/ })).toBeNull()
    expect(screen.getByText('Sin enlace oficial verificado')).toBeVisible()
  })

  it('does not link a source without a URL', () => {
    render(
      <SourceList
        sources={[
          {
            document: 'Ordenanza_519.pdf',
            page: 1,
            provenance: { ...PROVENANCE, sourceUrl: null },
          },
        ]}
      />,
    )

    expect(screen.queryByRole('link', { name: /Fuente 1/ })).toBeNull()
  })

  it('shows who issued each document, when and how current it is', async () => {
    const user = userEvent.setup()
    render(
      <SourceList sources={[{ document: 'Ordenanza_519.pdf', page: 1, provenance: PROVENANCE }]} />,
    )

    await user.tab()
    expect(screen.getByRole('link', { name: 'Ver fuentes' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('link', { name: /Fuente 1/ })).toHaveFocus()
    await user.tab()
    expect(screen.getByText('Ver el origen de las fuentes')).toHaveFocus()
    await user.keyboard('{Enter}')

    const details = screen.getByRole('group')
    expect(details).toHaveTextContent('Ordenanza municipal 519-MDC')
    expect(details).toHaveTextContent('Municipalidad Distrital de Carabayllo')
    expect(details).toHaveTextContent(/Publicada el\s*30 de diciembre de 2025/)
    expect(details).toHaveTextContent(/Consultada el\s*29 de noviembre de 2026/)
    expect(details).toHaveTextContent('Vigencia no verificada')
    expect(details).toHaveTextContent('reconocimiento óptico (OCR)')
    expect(details).toHaveTextContent('errores en las cifras')
    expect(details).toHaveTextContent('Verifica los datos en el documento original.')
    expect(within(details).getByRole('link', { name: /Abrir documento/ })).toHaveAttribute(
      'href',
      'https://example.org/519.pdf',
    )
  })

  it('omits the origin section when no source has provenance', () => {
    render(<SourceList sources={[{ document: 'TUPA.pdf', page: 3 }]} />)

    expect(screen.queryByText('Ver el origen de las fuentes')).toBeNull()
  })

  it('keeps the citation number of sources that have no origin to show', async () => {
    const user = userEvent.setup()
    render(
      <SourceList
        sources={[
          { document: 'TUPA.pdf', page: 3 },
          { document: 'Ordenanza_519.pdf', page: 1, provenance: PROVENANCE },
        ]}
      />,
    )

    await user.click(screen.getByText('Ver el origen de las fuentes'))

    expect(screen.getByRole('group')).toHaveTextContent('[2] Ordenanza 519')
  })
})

describe('formatProvenanceDate', () => {
  it('formats the date without shifting the day', () => {
    expect(formatProvenanceDate('2026-01-01')).toBe('1 de enero de 2026')
  })

  it.each([null, 'no_verificado', '2026-02-30', '2026-13-01'])(
    'omits the missing or invalid date %s',
    (value) => {
      expect(formatProvenanceDate(value)).toBeNull()
    },
  )
})
