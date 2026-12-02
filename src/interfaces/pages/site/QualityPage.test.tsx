import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { QualityError } from '@/domain'
import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

function renderQuality(quality = true) {
  const environment = createTestEnvironment({ quality })
  window.history.replaceState(null, '', '/calidad')
  render(<App services={environment.services} />)
  return environment
}

async function signIn(key = 'clave') {
  await userEvent.type(screen.getByLabelText('Clave de acceso'), key)
  await userEvent.click(screen.getByRole('button', { name: 'Ver resumen' }))
}

afterEach(() => {
  sessionStorage.clear()
})

describe('quality page', () => {
  it('is not available while the feature is off', () => {
    renderQuality(false)
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveTextContent('Calidad')
  })

  it('asks for the key and shows the summary', async () => {
    const { quality } = renderQuality()
    await signIn()

    expect(await screen.findByText('4.1')).toBeInTheDocument()
    expect(screen.getByText('12 %')).toBeInTheDocument()
    expect(screen.getByText('Dato desactualizado')).toBeInTheDocument()
    expect(screen.getByText('«El monto cambió»')).toBeInTheDocument()
    expect(screen.getByText('Bolsa de trabajo municipal')).toBeInTheDocument()
    expect(quality.calls).toEqual([{ days: 7, accessKey: 'clave' }])
    expect(sessionStorage.getItem('carabayllo-chat:quality-key')).toBe('clave')

    await userEvent.click(screen.getByRole('button', { name: 'Últimos 30 días' }))
    expect(quality.calls.at(-1)).toEqual({ days: 30, accessKey: 'clave' })
  })

  it('forgets a rejected key and asks again', async () => {
    const { quality } = renderQuality()
    quality.error = new QualityError('unauthorized', 'La clave de acceso no es válida.')
    await signIn('mala')

    expect(await screen.findByRole('alert')).toHaveTextContent('La clave de acceso no es válida.')
    expect(screen.getByLabelText('Clave de acceso')).toBeInTheDocument()
    expect(sessionStorage.getItem('carabayllo-chat:quality-key')).toBeNull()
  })

  it('explains when the backend has the panel turned off', async () => {
    const { quality } = renderQuality()
    quality.error = new QualityError(
      'disabled',
      'El panel de calidad no está activado en el servidor.',
    )
    await signIn()

    expect(await screen.findByRole('alert')).toHaveTextContent('QUALITY_ACCESS_KEY')
  })
})
