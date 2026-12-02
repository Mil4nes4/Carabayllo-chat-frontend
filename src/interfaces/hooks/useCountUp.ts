import { useEffect, useState } from 'react'

import { motionAllowed } from '@/interfaces/motion/environment'

export const COUNT_UP_MS = 1400

/** Valor del contador tras `elapsed` milisegundos: sube rápido y frena al llegar (cuártica). */
export function countUpValue(target: number, elapsed: number, duration = COUNT_UP_MS): number {
  const progress = Math.min(1, Math.max(0, elapsed / duration))
  return Math.round(target * (1 - Math.pow(1 - progress, 4)))
}

/**
 * Número que sube desde 0 hasta `target` cuando `run` es verdadero. Con movimiento reducido (o
 * si el navegador no anima) muestra el valor final desde el principio.
 */
export function useCountUp(target: number | undefined, run: boolean): number | undefined {
  const [shown, setShown] = useState<{ target: number; value: number }>()
  const animate = target !== undefined && motionAllowed()

  useEffect(() => {
    if (!animate || !run) return
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const elapsed = now - start
      setShown({ target, value: countUpValue(target, elapsed) })
      if (elapsed < COUNT_UP_MS) frame = requestAnimationFrame(step)
    })
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [animate, run, target])

  if (target === undefined || !animate) return target
  if (!run) return 0
  return shown?.target === target ? shown.value : 0
}
