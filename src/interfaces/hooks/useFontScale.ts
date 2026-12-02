import { useCallback, useEffect, useState } from 'react'

export const FONT_SCALE_STORAGE_KEY = 'carabayllo-chat:font-scale'
export const FONT_SCALES = [1, 1.125, 1.25] as const

function readStoredIndex(): number {
  try {
    const stored = Number(window.localStorage.getItem(FONT_SCALE_STORAGE_KEY))
    return Number.isInteger(stored) && stored >= 0 && stored < FONT_SCALES.length ? stored : 0
  } catch {
    return 0
  }
}

/**
 * Tamaño de letra en tres pasos. Multiplica la fuente raíz (que ya es fluida según el ancho de
 * la pantalla, ver `index.css`) con la variable `--font-scale`, así que todo lo medido en rem
 * crece junto con el texto. Se recuerda en este navegador.
 */
export function useFontScale(): { scale: number; cycle: () => void } {
  const [index, setIndex] = useState(readStoredIndex)
  const scale = FONT_SCALES[index] ?? 1

  useEffect(() => {
    const root = document.documentElement.style
    if (scale === 1) root.removeProperty('--font-scale')
    else root.setProperty('--font-scale', String(scale))
  }, [scale])

  const cycle = useCallback(() => {
    setIndex((current) => {
      const next = (current + 1) % FONT_SCALES.length
      try {
        window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(next))
      } catch {
        // Sin almacenamiento: el cambio vale solo para esta sesión.
      }
      return next
    })
  }, [])

  return { scale, cycle }
}
