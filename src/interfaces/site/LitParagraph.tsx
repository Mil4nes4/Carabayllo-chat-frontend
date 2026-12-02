import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

import { motionAllowed, supportsScrollTimelines } from '@/interfaces/motion/environment'

/**
 * Párrafo cuyas palabras se encienden una tras otra al bajar (concepto «Pliego»). Con animaciones
 * ligadas al scroll lo hace el CSS (`.lit-text`); sin ellas, un observador las enciende en cadena
 * al verlo una vez. Con movimiento reducido el texto se ve completo desde el principio.
 */
export function LitParagraph({ text, children }: { text: string; children?: ReactNode }) {
  const paragraph = useRef<HTMLParagraphElement>(null)
  const words = text.split(' ')

  useEffect(() => {
    const element = paragraph.current
    if (!element) return
    if (supportsScrollTimelines() && motionAllowed()) return
    if (!motionAllowed() || typeof IntersectionObserver === 'undefined') {
      element.dataset.lit = 'all'
      return
    }
    const timers: number[] = []
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        element.querySelectorAll<HTMLElement>('span[aria-hidden]').forEach((word, index) => {
          timers.push(
            window.setTimeout(() => {
              word.dataset.on = ''
            }, index * 35),
          )
        })
      },
      { threshold: 0.6 },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      timers.forEach((timer) => {
        window.clearTimeout(timer)
      })
    }
  }, [text])

  return (
    <div className="lit">
      <p ref={paragraph} className="lit-text">
        <span className="sr-only">{text}</span>
        {words.map((word, index) => (
          <span
            key={`${String(index)}-${word}`}
            aria-hidden="true"
            style={{ '--k': ((index * 60) / words.length).toFixed(1) } as CSSProperties}
          >
            {word}{' '}
          </span>
        ))}
      </p>
      {children && <div className="lit-foot">{children}</div>}
    </div>
  )
}
