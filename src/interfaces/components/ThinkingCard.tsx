import { useEffect, useRef, useState } from 'react'

import { nextThinkingChange, THINKING_PHRASES, thinkingState } from '@/interfaces/chat/thinking'
import { SearchingDocumentsArt } from '@/interfaces/illustrations/StateArt'

import { SwapText } from './SwapText'

/** Velocidad del borde en la espera larga (frenado, sin saltos: se cambia la velocidad en vivo). */
const SLOW_RATE = 0.35

/**
 * Tarjeta de espera hasta que llega la primera palabra: borde con un destello que gira, frases que
 * rotan y, en la espera larga, el borde se frena y avisa que está tardando. Las frases rotan solo
 * a la vista; a los lectores de pantalla se les dice una vez qué pasa y, luego, si tarda.
 */
export function ThinkingCard() {
  const cardRef = useRef<HTMLDivElement>(null)
  const [elapsed, setElapsed] = useState(0)

  // Un solo temporizador hasta el próximo cambio de frase o de fase.
  useEffect(() => {
    const start = performance.now() - elapsed
    const timer = window.setTimeout(() => {
      setElapsed(performance.now() - start)
    }, nextThinkingChange(elapsed))
    return () => {
      window.clearTimeout(timer)
    }
  }, [elapsed])

  const { phrase, slow } = thinkingState(elapsed)

  // El borde se frena poco a poco: se baja la velocidad de su animación sin reiniciarla.
  useEffect(() => {
    if (!slow) return
    const card = cardRef.current
    if (!card || typeof card.getAnimations !== 'function') return
    for (const animation of card.getAnimations({ subtree: true })) {
      if (typeof animation.updatePlaybackRate === 'function')
        animation.updatePlaybackRate(SLOW_RATE)
    }
  }, [slow])

  return (
    <div ref={cardRef} role="status" className="thinking-card" data-slow={slow || undefined}>
      <SearchingDocumentsArt className="h-16 w-[7.4rem] shrink-0" />
      <p className="min-w-0 text-sm">
        <span className="sr-only">Buscando en los documentos de la Municipalidad. </span>
        <span aria-hidden="true" className="block">
          <SwapText text={THINKING_PHRASES[phrase] ?? ''} className="thinking-phrase" />
        </span>
        <span className="text-ink-muted block text-xs">
          {slow
            ? 'Está tardando más de lo normal. Puedes seguir esperando.'
            : 'Suele tardar unos segundos.'}
        </span>
      </p>
    </div>
  )
}
