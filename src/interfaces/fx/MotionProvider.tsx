import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

const loadFeatures = () => import('./motion-features').then((module) => module.default)

/**
 * Motion (paquete `motion`) solo para los efectos de la ronda 9; los efectos anteriores (View
 * Transitions, dibujos de línea, telones…) no lo usan. Los componentes animan con `m.*`: el
 * núcleo es pequeño y las funciones de animación llegan en un trozo aparte, después de la primera
 * pintura (`LazyMotion`). Con movimiento reducido en el sistema, Motion deja cada animación de
 * transformación en su estado final (`reducedMotion="user"`).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  )
}
