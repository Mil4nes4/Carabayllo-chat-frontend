import { describe, expect, it } from 'vitest'

import { codeForStreamError, parseRetryAfter } from './errors'

const NOW = new Date('2026-11-29T12:00:00Z')

describe('parseRetryAfter', () => {
  it('reads seconds', () => {
    expect(parseRetryAfter('60', NOW)).toBe(60)
    expect(parseRetryAfter('1', NOW)).toBe(1)
  })

  it('reads an HTTP date', () => {
    expect(parseRetryAfter('Sun, 29 Nov 2026 12:00:30 GMT', NOW)).toBe(30)
  })

  it.each([null, '', 'pronto', '0', '-5', 'Sun, 29 Nov 2026 11:00:00 GMT'])(
    'ignores unusable values (%s)',
    (value) => {
      expect(parseRetryAfter(value, NOW)).toBeUndefined()
    },
  )
})

describe('codeForStreamError', () => {
  it('maps the known stream error codes', () => {
    expect(codeForStreamError('rate_limited')).toBe('rate_limited')
    expect(codeForStreamError('service_unavailable')).toBe('service_unavailable')
    expect(codeForStreamError('conversation_not_found')).toBe('conversation_not_found')
    expect(codeForStreamError('internal_error')).toBe('unexpected')
  })
})
