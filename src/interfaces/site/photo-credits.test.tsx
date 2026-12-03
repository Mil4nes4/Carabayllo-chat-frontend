import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from '@/interfaces/App'
import { createTestEnvironment } from '@/interfaces/testing/render-app'

import { PHOTO_CREDITS } from './photo-credits'
import { PHOTO_WIDTHS } from './photo-widths'

function renderAt(path: string) {
  window.history.replaceState(null, '', path)
  const environment = createTestEnvironment()
  render(<App services={environment.services} />)
}

describe('photo credits', () => {
  it('credits every optimized photo with its author, licence and file page', () => {
    const credited = PHOTO_CREDITS.map((credit) => credit.src.replace(/^\/fotos\/|\.jpg$/g, ''))
    // La foto del estadio es propia del equipo: no lleva crédito.
    const external = Object.keys(PHOTO_WIDTHS).filter((name) => name !== 'estadio-ricardo-palma')
    expect([...credited].sort()).toEqual(external.sort())
    for (const credit of PHOTO_CREDITS) {
      expect(credit.page).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
      expect(credit.author).not.toBe('')
    }
  })

  it('lists the credits in the footer with links to each file and licence', () => {
    renderAt('/sedes')
    const list = screen.getByRole('list', { name: 'Créditos de las fotos' })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(PHOTO_CREDITS.length)
    const fortin = within(list).getByRole('link', { name: 'Fundo El Fortín' })
    expect(fortin).toHaveAttribute('href', expect.stringContaining('LIM-138_(22).jpg'))
    const river = items.find((item) => item.textContent.includes('Ministerio de Defensa'))
    expect(river && within(river).getByRole('link', { name: 'CC BY 2.0' })).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/2.0/deed.es',
    )
  })
})
