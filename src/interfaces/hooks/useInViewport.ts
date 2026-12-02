import { useEffect, useRef, useState } from 'react'

/**
 * ¿El elemento está a la vista? Con `once` queda en verdadero la primera vez que entra. Sin
 * IntersectionObserver (navegadores viejos, pruebas) se considera a la vista desde el principio,
 * para que nada quede oculto esperando una animación.
 */
export function useInViewport<T extends Element>({
  once = false,
  amount = 0,
}: { once?: boolean; amount?: number } = {}) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting && once) {
          setInView(true)
          observer.disconnect()
          return
        }
        if (!once) setInView(entry.isIntersecting)
      },
      { threshold: amount },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [once, amount])

  return { ref, inView }
}
