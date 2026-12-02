import { describe, expect, it } from 'vitest'

import { createContainer } from './container'

describe('createContainer', () => {
  it('wires every use case', () => {
    const container = createContainer({ VITE_API_URL: 'http://api.test' })

    expect(Object.keys(container).sort()).toEqual([
      'browseProcedures',
      'deleteConversation',
      'listConversations',
      'listDocuments',
      'loadConversation',
      'rateMessage',
      'sendMessage',
    ])
  })

  it('fails fast when the configuration is invalid', () => {
    expect(() => createContainer({ VITE_API_URL: 'invalid' })).toThrow(/Configuración inválida/)
  })
})
