import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { THEME_STORAGE_KEY } from '@/interfaces/hooks/useTheme'

import { ThemeToggle } from './ThemeToggle'

function mockSystemTheme(prefersDark: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      matches: prefersDark,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  )
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('follows the system theme when nothing was chosen', () => {
    mockSystemTheme(true)

    render(<ThemeToggle />)

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(screen.getByRole('button', { name: 'Cambiar a tema claro' })).toBeInTheDocument()
  })

  it('toggles the theme and remembers the choice', async () => {
    mockSystemTheme(false)
    render(<ThemeToggle />)

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar a tema oscuro' }))

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('prefers the stored choice over the system theme', () => {
    mockSystemTheme(true)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')

    render(<ThemeToggle />)

    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('paints the mobile browser bar with the page background of each theme', async () => {
    mockSystemTheme(false)
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)

    render(<ThemeToggle />)
    expect(meta.content).toBe('#f8faf9')

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar a tema oscuro' }))
    expect(meta.content).toBe('#0f1514')

    meta.remove()
  })
})
