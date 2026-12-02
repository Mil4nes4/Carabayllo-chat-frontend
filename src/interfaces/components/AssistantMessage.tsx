import { Check, Copy } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from 'react'

import { LOW_RATING_LIMIT, type RatingFeedback, type Stars } from '@/domain'
import type { ChatMessageView } from '@/interfaces/chat/useChat'

import { CITATION_EVENT, lightUp } from '@/interfaces/chat/citations'
import { motionAllowed } from '@/interfaces/motion/environment'

import { ReadAloudButton } from './ReadAloudButton'
import { SourceList } from './SourceList'
import { StarRating } from './StarRating'
import { ThinkingCard } from './ThinkingCard'
import { WhatWasMissing } from './WhatWasMissing'
import { useServices } from '@/interfaces/services'

// El renderizador de Markdown es la dependencia más pesada: se descarga al mostrar la primera respuesta.
const MarkdownContent = lazy(() =>
  import('./MarkdownContent').then((module) => ({ default: module.MarkdownContent })),
)

export interface AssistantMessageProps {
  message: ChatMessageView
  onRate: (stars: Stars) => void
  onFeedback?: ((feedback: RatingFeedback) => Promise<void>) | undefined
}

/**
 * Al pulsar una cita [n] del texto, lleva a su recuadro en «Fuentes citadas», le da el foco y lo
 * resalta un momento.
 */
function revealCitation(event: MouseEvent<HTMLElement>) {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest<HTMLElement>('button[data-citation]')
  const citation = button?.dataset.citation
  if (citation === undefined) return
  const article = event.currentTarget
  article.dispatchEvent(new CustomEvent(CITATION_EVENT, { bubbles: true, detail: citation }))
  const box = article.querySelector<HTMLElement>(`[data-cites~="${citation}"]`)
  if (!box) return
  if (typeof box.scrollIntoView === 'function') {
    box.scrollIntoView({ block: 'nearest', behavior: motionAllowed() ? 'smooth' : 'auto' })
  }
  box.focus({ preventScroll: true })
  lightUp(box)
}

export function AssistantMessage({ message, onRate, onFeedback }: AssistantMessageProps) {
  const { features } = useServices()
  const asksWhatWasMissing =
    features.quality &&
    onFeedback !== undefined &&
    message.rating !== undefined &&
    message.rating <= LOW_RATING_LIMIT
  const isStreaming = message.status === 'streaming'
  const hasText = message.content !== ''

  return (
    // Delega el clic de los botones de cita (que ya se activan con el teclado).
    <article
      aria-label="Respuesta del asistente"
      className="max-w-none"
      data-message-key={message.key}
      onClick={revealCitation}
    >
      {hasText ? (
        <Suspense fallback={<p className="whitespace-pre-wrap">{message.content}</p>}>
          <MarkdownContent
            animateTail={isStreaming}
            className={
              isStreaming
                ? "after:bg-brand max-w-[70ch] text-base leading-7 after:ml-1 after:inline-block after:h-4 after:w-0.5 after:animate-pulse after:align-middle after:content-['']"
                : 'max-w-[70ch] text-base leading-7'
            }
          >
            {message.content}
          </MarkdownContent>
        </Suspense>
      ) : (
        <ThinkingCard />
      )}

      {message.interrupted && (
        <p className="text-danger mt-3 text-sm">
          La respuesta se interrumpió antes de terminar. Puedes reintentar la consulta.
        </p>
      )}

      {!isStreaming && hasText && !message.interrupted && (
        <>
          <SourceList sources={message.sources} />
          <div className="mt-2 -ml-2 flex flex-wrap items-center gap-1">
            <CopyButton text={message.content} />
            <ReadAloudButton text={message.content} />
            {message.messageId !== undefined && (
              <StarRating value={message.rating} onRate={onRate} />
            )}
          </div>
          {asksWhatWasMissing && (
            <WhatWasMissing sent={message.feedbackSent === true} onSubmit={onFeedback} />
          )}
        </>
      )}
    </article>
  )
}

/** Copiar: el icono se transforma en un check al copiar y se anuncia «Respuesta copiada». */
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const reduce = useReducedMotion()

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  const label = copied ? 'Respuesta copiada' : 'Copiar respuesta'
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        data-copied={copied || undefined}
        onClick={() => {
          void copy()
        }}
        className="copy-morph text-ink-muted hover:bg-sunken hover:text-ink inline-flex size-8 items-center justify-center rounded-full transition-colors duration-150"
      >
        <span aria-hidden="true" className="copy-morph-icon">
          <AnimatePresence initial={false}>
            <m.span
              key={copied ? 'check' : 'copy'}
              initial={reduce ? false : { scale: 0.4, rotate: copied ? -60 : 60, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={
                reduce ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.4, opacity: 0 }
              }
              transition={{ type: 'spring', stiffness: 520, damping: 26 }}
            >
              {copied ? <Check size={16} strokeWidth={2} /> : <Copy size={16} strokeWidth={1.5} />}
            </m.span>
          </AnimatePresence>
        </span>
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Respuesta copiada' : ''}
      </span>
    </>
  )
}
