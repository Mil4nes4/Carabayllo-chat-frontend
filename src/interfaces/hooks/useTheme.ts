import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'carabayllo-chat:theme'

const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Color de la barra del navegador en el móvil: el mismo fondo de la página (`--paper`). */
const THEME_COLORS: Record<Theme, string> = { light: '#f8faf9', dark: '#0f1514' }

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

function readStoredTheme(): Theme | undefined {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : undefined
  } catch {
    return undefined
  }
}

function systemTheme(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

/** Tema activo: lo elegido por la persona o, si nunca eligió, el del sistema (que se sigue en vivo). */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [chosen, setChosen] = useState<Theme | undefined>(readStoredTheme)
  const [system, setSystem] = useState<Theme>(systemTheme)
  const theme = chosen ?? system

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY)
    function handleChange() {
      setSystem(query.matches ? 'dark' : 'light')
    }
    query.addEventListener('change', handleChange)
    return () => {
      query.removeEventListener('change', handleChange)
    }
  }, [])

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Sin almacenamiento disponible: el cambio vale solo para esta sesión.
    }
    // Se aplica en el acto (no solo en el efecto) para que la transición capture el tema nuevo.
    applyTheme(next)
    setChosen(next)
  }, [theme])

  return { theme, toggleTheme }
}
