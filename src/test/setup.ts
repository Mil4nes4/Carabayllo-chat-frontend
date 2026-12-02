import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  // Cada prueba empieza en la portada; las que necesitan otra pantalla cambian la URL.
  window.history.replaceState(null, '', '/')
  document.documentElement.style.fontSize = ''
  window.localStorage.clear()
})

// jsdom no implementa matchMedia.
window.matchMedia = vi.fn().mockImplementation((query: string) => ({
  matches: false,
  media: query,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}))
