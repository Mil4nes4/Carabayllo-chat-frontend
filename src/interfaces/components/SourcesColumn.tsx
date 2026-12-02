import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { CITATION_EVENT, lightUp } from '@/interfaces/chat/citations'
import { formatDocumentName } from '@/interfaces/chat/format-document-name'
import { groupSources } from '@/interfaces/chat/group-sources'
import type { ChatMessageView } from '@/interfaces/chat/useChat'

/** Mensajes con fuentes que ya terminaron (los únicos que la columna puede mostrar). */
function withSources(messages: readonly ChatMessageView[]): ChatMessageView[] {
  return messages.filter(
    (message) =>
      message.role === 'assistant' && message.status !== 'streaming' && message.sources.length > 0,
  )
}

/**
 * Columna derecha (pantallas muy anchas): las fuentes de la respuesta que se está leyendo. Un
 * IntersectionObserver sobre la conversación decide cuál es; al pulsar una cita [n] en el texto,
 * la columna muestra esa respuesta y resalta su fuente.
 */
export function SourcesColumn({ messages }: { messages: readonly ChatMessageView[] }) {
  const cited = withSources(messages)
  const [visibleKey, setVisibleKey] = useState<string | undefined>()
  const listRef = useRef<HTMLOListElement>(null)
  const keys = cited.map((message) => message.key).join(' ')

  // La respuesta con más superficie a la vista dentro de la conversación.
  useEffect(() => {
    const log = document.querySelector<HTMLElement>('[role="log"]')
    if (!log || typeof IntersectionObserver === 'undefined') return
    const ratios = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.messageKey
          if (key !== undefined) ratios.set(key, entry.intersectionRatio)
        }
        let best: string | undefined
        let bestRatio = 0
        ratios.forEach((ratio, key) => {
          if (ratio > bestRatio) {
            best = key
            bestRatio = ratio
          }
        })
        if (best !== undefined) setVisibleKey(best)
      },
      { root: log, threshold: [0, 0.15, 0.35, 0.6, 0.85, 1] },
    )
    for (const key of keys.split(' ')) {
      const article = log.querySelector(`[data-message-key="${CSS.escape(key)}"]`)
      if (article) observer.observe(article)
    }
    return () => {
      observer.disconnect()
    }
  }, [keys])

  // Una cita pulsada en el texto: la columna salta a esa respuesta y resalta la fuente.
  useEffect(() => {
    function handleCitation(event: Event) {
      if (!(event instanceof CustomEvent) || !(event.target instanceof HTMLElement)) return
      const key = event.target.dataset.messageKey
      if (key === undefined) return
      const citation = String(event.detail)
      setVisibleKey(key)
      // Tras pintar la respuesta elegida, se resalta su fuente.
      requestAnimationFrame(() => {
        const box = listRef.current?.querySelector<HTMLElement>(`[data-cites~="${citation}"]`)
        if (box) lightUp(box)
      })
    }
    document.addEventListener(CITATION_EVENT, handleCitation)
    return () => {
      document.removeEventListener(CITATION_EVENT, handleCitation)
    }
  }, [])

  const shown = cited.find((message) => message.key === visibleKey) ?? cited.at(-1)
  if (!shown) return null
  const index = messages.indexOf(shown)
  const question = messages.slice(0, index).findLast((message) => message.role === 'user')?.content
  const groups = groupSources(shown.sources)

  return (
    <aside
      aria-label="Fuentes de la respuesta en pantalla"
      className="sources-column"
      data-message-key={shown.key}
    >
      <h2 className="text-ink-muted text-xs font-semibold tracking-[0.08em] uppercase">
        Fuentes citadas
      </h2>
      {question && (
        <p className="text-ink-muted mt-1 line-clamp-2 text-sm">En la respuesta a «{question}»</p>
      )}
      <ol ref={listRef} className="mt-3 grid gap-2.5" key={shown.key}>
        {groups.map(({ document, citations, pages, provenance }) => {
          const href = provenance?.sourceUrl ?? undefined
          return (
            <li key={document} data-cites={citations.join(' ')} className="source-box">
              <span className="source-box-main">
                <span aria-hidden="true" className="source-box-num text-lg">
                  [{citations.join(', ')}]
                </span>
                <span className="min-w-0 text-[0.95rem]">
                  <span className="block font-semibold wrap-anywhere">
                    <span className="sr-only">
                      {citations.length === 1 ? 'Fuente' : 'Fuentes'} {citations.join(', ')}:{' '}
                    </span>
                    {formatDocumentName(document)}
                  </span>
                  <span className="text-ink-muted block text-sm">
                    {pages.size === 1 ? 'pág.' : 'págs.'} {[...pages].join(', ')}
                  </span>
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-brand mt-1 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-2"
                    >
                      Sitio externo
                      <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                      <span className="sr-only"> (se abre en una pestaña nueva)</span>
                    </a>
                  )}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </aside>
  )
}
