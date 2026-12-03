import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HomeGallery } from './HomeGallery'

function openPhoto(name: RegExp) {
  render(<HomeGallery />)
  const button = screen.getByRole('button', { name })
  button.focus()
  fireEvent.click(button)
  return { button, dialog: screen.getByRole('dialog') }
}

describe('HomeGallery', () => {
  it('gives each photo an accessible button', () => {
    render(<HomeGallery />)
    expect(screen.getAllByRole('button', { name: /^Ver en grande: / })).toHaveLength(6)
  })

  it('opens the viewer on the pressed photo with its credit', () => {
    const { dialog } = openPhoto(/Paseo de la Plaza de Armas/)
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('heading', { name: 'Paseo de la Plaza' })).toBeInTheDocument()
    expect(dialog).toHaveTextContent('2 de 6')
    expect(dialog).toHaveTextContent('Percy Patrick Yamo Cruz')
    expect(screen.getByRole('link', { name: /Ver en Wikimedia Commons/ })).toHaveAttribute(
      'href',
      expect.stringContaining('commons.wikimedia.org'),
    )
    expect(dialog).toHaveFocus()
  })

  it('shows a short description under the photo, also read as the dialog description', () => {
    const { dialog } = openPhoto(/Fachada de adobe de la capilla/)
    expect(dialog).toHaveAccessibleDescription(
      'Fachada de adobe de la capilla de la hacienda Caballero, con su campanario.',
    )
    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    expect(dialog).toHaveAccessibleDescription(
      'Torreón y muros de la casa hacienda del fundo El Fortín.',
    )
  })

  it('reveals the whole card (light border included) instead of only the figure', () => {
    render(<HomeGallery />)
    const [first] = screen.getAllByRole('button', { name: /^Ver en grande: / })
    expect(first).toHaveClass('reveal-photo', 'fx-light')
    expect(first?.querySelector('figure')).not.toHaveClass('reveal-photo')
  })

  it('moves with the arrow keys, wrapping around', () => {
    const { dialog } = openPhoto(/Paseo de la Plaza de Armas/)
    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    expect(dialog).toHaveTextContent('3 de 6')
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
    expect(dialog).toHaveTextContent('1 de 6')
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
    expect(dialog).toHaveTextContent('6 de 6')
    expect(screen.getByRole('heading', { name: 'Fundo El Fortín' })).toBeInTheDocument()
  })

  it('closes with Escape and returns the focus to the photo being shown', () => {
    const { dialog } = openPhoto(/Paseo de la Plaza de Armas/)
    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Casa hacienda Punchauca/ })).toHaveFocus()
  })

  it('returns the focus to the same photo when closed with its button', () => {
    const { button } = openPhoto(/Muralla de Tungasuca/)
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })

  it('keeps the focus inside the viewer with Tab', () => {
    const { dialog } = openPhoto(/Muralla de Tungasuca/)
    const close = screen.getByRole('button', { name: 'Cerrar' })
    close.focus()
    fireEvent.keyDown(dialog, { key: 'Tab' })
    expect(dialog.contains(document.activeElement)).toBe(true)
    expect(close).not.toHaveFocus()
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })
    expect(close).toHaveFocus()
  })

  it('locks the page scroll while open', () => {
    openPhoto(/Muralla de Tungasuca/)
    expect(document.documentElement.style.overflow).toBe('hidden')
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(document.documentElement.style.overflow).toBe('')
  })
})
