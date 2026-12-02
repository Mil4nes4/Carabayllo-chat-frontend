import { Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'

import { speakableText } from '@/interfaces/chat/speakable-text'

/** Lee la respuesta con la voz del navegador (sin servicios externos). */
export function ReadAloudButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(
    () => () => {
      if (supported) window.speechSynthesis.cancel()
    },
    [supported],
  )

  if (!supported) return null

  function toggle() {
    const synth = window.speechSynthesis
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(speakableText(text))
    utterance.lang = 'es-PE'
    utterance.rate = 0.95
    const voice = synth.getVoices().find((candidate) => candidate.lang.startsWith('es'))
    if (voice) utterance.voice = voice
    utterance.onend = () => {
      setSpeaking(false)
    }
    utterance.onerror = () => {
      setSpeaking(false)
    }
    synth.speak(utterance)
    setSpeaking(true)
  }

  return (
    <button
      type="button"
      aria-pressed={speaking}
      onClick={toggle}
      className="text-ink-muted hover:bg-sunken hover:text-ink aria-pressed:bg-brand-soft aria-pressed:text-brand rounded-control inline-flex h-8 items-center gap-1.5 px-2.5 text-sm transition-colors"
    >
      {speaking ? (
        <Square size={14} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Volume2 size={16} strokeWidth={1.5} aria-hidden="true" />
      )}
      {/* Ecualizador mientras habla (decorativo). */}
      {speaking && (
        <span className="voice-eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      {speaking ? 'Detener lectura' : 'Leer en voz alta'}
    </button>
  )
}
