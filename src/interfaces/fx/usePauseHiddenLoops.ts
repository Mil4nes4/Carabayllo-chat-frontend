import { useEffect } from 'react'

/**
 * Con la pestaña oculta, marca la raíz con `data-tab-hidden` para que las animaciones CSS en
 * bucle se pausen (`styles/fx.css`) y no gasten batería ni CPU mientras nadie las mira.
 */
export function usePauseHiddenLoops() {
  useEffect(() => {
    const root = document.documentElement
    const sync = () => {
      root.toggleAttribute('data-tab-hidden', document.hidden)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      root.removeAttribute('data-tab-hidden')
    }
  }, [])
}
