import { AnimatePresence, m, useReducedMotion } from 'motion/react'

const EASE_OUT = [0.2, 0.8, 0.2, 1] as const

/**
 * Texto de una línea que, al cambiar, sale hacia arriba mientras el nuevo sube desde abajo. Con
 * movimiento reducido cambia sin animación.
 */
export function SwapText({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <span className={`swap-text ${className ?? ''}`}>
      {reduce ? (
        <span>{text}</span>
      ) : (
        <AnimatePresence initial={false}>
          <m.span
            key={text}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
          >
            {text}
          </m.span>
        </AnimatePresence>
      )}
    </span>
  )
}
