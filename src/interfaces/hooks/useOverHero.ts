import { useCallback, useSyncExternalStore } from 'react'

/** Alto de la cabecera del sitio (`h-16`), en píxeles según el tamaño de letra actual. */
function headerHeight(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) * 4
}

/**
 * ¿La cabecera está todavía sobre la foto de la portada? Es verdad mientras el borde inferior de
 * `selector` quede por debajo de la cabecera. Si la portada aún no está en la página, se mira solo
 * si se está arriba del todo. Con `enabled` en falso siempre es falso.
 */
export function useOverHero(enabled: boolean, selector = '.story-hero'): boolean {
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!enabled) return () => undefined
      let frame = 0
      const schedule = () => {
        frame ||= requestAnimationFrame(() => {
          frame = 0
          listener()
        })
      }
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      // La portada se monta después que la cabecera: una lectura más en el siguiente cuadro.
      schedule()
      return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
      }
    },
    [enabled],
  )
  const snapshot = useCallback(() => {
    if (!enabled) return false
    const hero = document.querySelector(selector)
    if (!hero) return window.scrollY < 8
    return hero.getBoundingClientRect().bottom > headerHeight()
  }, [enabled, selector])
  return useSyncExternalStore(subscribe, snapshot, () => enabled)
}
