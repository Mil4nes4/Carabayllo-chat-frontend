import { useCallback, useEffect, useRef, useState } from 'react'

/** Tiempo mínimo entre dos repeticiones: no reinicia una demostración que está a la mitad. */
const MIN_REPLAY_MS = 1800

/**
 * Turno de una mini demostración: vale 0 hasta que el bloque entra en pantalla (la mitad a la
 * vista), luego 1, y sube en cada `replay` (al pasar el mouse o enfocar). Sirve de `key` para que
 * las animaciones CSS vuelvan a empezar. Sin IntersectionObserver arranca en 1.
 */
export function useDemoRun<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const started = useRef(0)
  const [run, setRun] = useState(() => (typeof IntersectionObserver === 'undefined' ? 1 : 0))

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        started.current = performance.now()
        setRun((value) => value || 1)
        observer.disconnect()
      },
      { threshold: 0.5 },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])

  const replay = useCallback(() => {
    const now = performance.now()
    if (now - started.current < MIN_REPLAY_MS) return
    started.current = now
    setRun((value) => value + 1)
  }, [])

  return { ref, run, replay }
}
