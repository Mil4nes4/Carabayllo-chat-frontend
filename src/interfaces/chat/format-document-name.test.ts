import { describe, expect, it } from 'vitest'

import { formatDocumentName } from './format-document-name'

describe('formatDocumentName', () => {
  it('removes the extension and the underscores', () => {
    expect(formatDocumentName('Ordenanza_519-MDC_2025_Arbitrios_2026.pdf')).toBe(
      'Ordenanza 519-MDC 2025 Arbitrios 2026',
    )
  })

  it('keeps names that are already readable', () => {
    expect(formatDocumentName('TUPA')).toBe('TUPA')
  })
})
