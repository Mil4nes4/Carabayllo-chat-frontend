import { describe, expect, it } from 'vitest'

import { loadConfig } from './config'

describe('loadConfig', () => {
  it('reads the API url from the environment', () => {
    expect(loadConfig({ VITE_API_URL: 'https://api.carabayllo.example' })).toEqual({
      apiUrl: 'https://api.carabayllo.example',
    })
  })

  it('falls back to the local backend when the variable is missing', () => {
    expect(loadConfig({})).toEqual({ apiUrl: 'http://localhost:8000' })
  })

  it('fails with a clear message when the url is invalid', () => {
    expect(() => loadConfig({ VITE_API_URL: 'no es una url' })).toThrow(/Configuración inválida/)
  })
})
