import { Check, Copy } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import type { Stars } from '@/domain'
import type { ChatMessageView } from '@/interfaces/chat/useChat'

import { SourceList } from './SourceList'
import { StarRating } from './StarRating'
import { Skeleton } from './ui/Skeleton'
import { IconButton } from './ui/IconButton'

// El renderizador de Markdown es la dependencia más pesada: se descarga al mostrar la primera respuesta.
const MarkdownContent = lazy(() =>
  import('./MarkdownContent').then((module) => ({ default: module.MarkdownContent })),
)

export interface AssistantMessageProps {
  message: ChatMessageView
  onRate: (stars: Stars) => void
}

export function AssistantMessage({ message, onRate }: AssistantMessageProps) {
  const isStreaming = message.status === 'streaming'
  const hasText = message.content !== ''

  return (
    <article aria-label="Respuesta del asistente" className="max-w-none">
      {hasText ? (
        <Suspense fallback={<p className="whitespace-pre-wrap">{message.content}</p>}>
          <MarkdownContent
            className={
              isStreaming
                ? "after:bg-brand text-[1.0625rem] leading-relaxed after:ml-1 after:inline-block after:h-4 after:w-0.5 after:animate-pulse after:align-middle after:content-['']"
                : 'text-[1.0625rem] leading-relaxed'
            }
          >
            {message.content}
          </MarkdownContent>
        </Suspense>
      ) : (
        <div role="status" className="space-y-2">
          <p className="text-ink-muted text-sm">Buscando en los documentos de la Municipalidad…</p>
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      )}

      {message.interrupted && (
        <p className="text-danger mt-3 text-sm">
          La respuesta se interrumpió antes de terminar. Puedes reintentar la consulta.
        </p>
      )}

      {!isStreaming && hasText && !message.interrupted && (
        <>
          <SourceList sources={message.sources} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <CopyButton text={message.content} />
            {message.messageId !== undefined && (
              <StarRating value={message.rating} onRate={onRate} />
            )}
          </div>
        </>
      )}
    </article>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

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

  return (
    <IconButton
      label={copied ? 'Respuesta copiada' : 'Copiar respuesta'}
      icon={copied ? <Check size={16} strokeWidth={1.5} /> : <Copy size={16} strokeWidth={1.5} />}
      onClick={() => {
        void copy()
      }}
      className="size-8"
    />
  )
}
