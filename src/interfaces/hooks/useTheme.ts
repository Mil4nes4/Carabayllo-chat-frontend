import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'carabayllo-chat:theme'

const DARK_QUERY = '(prefers-color-scheme: dark)'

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
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Sin almacenamiento disponible: el cambio vale solo para esta sesión.
    }
    // Se aplica en el acto (no solo en el efecto) para que la transición capture el tema nuevo.
    document.documentElement.dataset.theme = next
    setChosen(next)
  }, [theme])

  return { theme, toggleTheme }
}
