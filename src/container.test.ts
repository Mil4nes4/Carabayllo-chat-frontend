import { describe, expect, it } from 'vitest'

import { createContainer } from './container'

describe('createContainer', () => {
  it('wires every use case', () => {
    const container = createContainer({ VITE_API_URL: 'http://api.test' })

    expect(Object.keys(container).sort()).toEqual([
      'browseProcedures',
      'deleteConversation',
      'features',
      'getQualitySummary',
      'listConversations',
      'listDocuments',
      'loadConversation',
      'rateMessage',
      'sendMessage',
      'sendRatingFeedback',
      'summarizeSourcePortals',
    ])
  })

  it('keeps the quality features off unless enabled', () => {
    expect(createContainer({}).features.quality).toBe(false)
    expect(createContainer({ VITE_QUALITY_FEATURES: 'true' }).features.quality).toBe(true)
  })

  it('fails fast when the configuration is invalid', () => {
    expect(() => createContainer({ VITE_API_URL: 'invalid' })).toThrow(/Configuración inválida/)
  })
})
