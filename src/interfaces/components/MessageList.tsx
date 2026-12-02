import { animate } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'

import type { RatingFeedback, Stars } from '@/domain'
import type { ChatMessageView } from '@/interfaces/chat/useChat'
import { motionAllowed } from '@/interfaces/motion/environment'

import { AssistantMessage } from './AssistantMessage'

const NEAR_BOTTOM_PX = 120

/**
 * La burbuja de la pregunta recién enviada «vuela» desde la caja de texto hasta su sitio (FLIP:
 * se mide dónde queda, se dibuja una copia fija sobre la página que parte de la caja de texto y
 * llega con `transform`; la copia evita que el panel con scroll la recorte). Decorativo.
 */
function flyFromComposer(bubble: HTMLElement) {
  const composer = document.getElementById('question')
  if (!composer || !motionAllowed()) return
  const from = composer.getBoundingClientRect()
  const to = bubble.getBoundingClientRect()
  if (to.width === 0 || from.width === 0) return
  const ghost = bubble.cloneNode(true) as HTMLElement
  ghost.setAttribute('aria-hidden', 'true')
  ghost.classList.add('bubble-flying')
  Object.assign(ghost.style, {
    left: `${String(to.left)}px`,
    top: `${String(to.top)}px`,
    width: `${String(to.width)}px`,
  })
  document.body.append(ghost)
  bubble.style.visibility = 'hidden'
  const done = () => {
    ghost.remove()
    bubble.style.visibility = ''
  }
  animate(
    ghost,
    {
      x: [from.left - to.left, 0],
      y: [from.top - to.top, 0],
      scale: [0.96, 1],
      opacity: [0.4, 1],
    },
    { duration: 0.46, ease: [0.2, 0.8, 0.2, 1] },
  ).then(done, done)
}

export interface MessageListProps {
  messages: readonly ChatMessageView[]
  onRate: (key: string, stars: Stars) => void
  onFeedback?: ((key: string, feedback: RatingFeedback) => Promise<void>) | undefined
}

export function MessageList({ messages, onRate, onFeedback }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stickToBottom = useRef(true)
  const seenKeys = useRef<Set<string> | undefined>(undefined)

  // Solo sigue el final si la persona no se desplazó hacia arriba a leer. Va antes de pintar para
  // que la burbuja que vuela sepa dónde queda.
  useLayoutEffect(() => {
    const container = containerRef.current
    // Una pregunta recién enviada (la penúltima, seguida de la respuesta que empieza) siempre se
    // muestra, aunque la persona estuviera leyendo más arriba.
    const seen = seenKeys.current
    // Al montarse con la primera pregunta (desde la bienvenida) también vuela; con un historial no.
    const fresh =
      seen === undefined
        ? messages.length <= 2 && messages.at(-1)?.status === 'streaming'
          ? messages
          : []
        : messages.filter((message) => !seen.has(message.key))
    seenKeys.current = new Set(messages.map((message) => message.key))
    const asked = fresh.length <= 2 ? fresh.find((message) => message.role === 'user') : undefined
    if (asked || messages.at(-1)?.role === 'user') stickToBottom.current = true
    if (container && stickToBottom.current) {
      container.scrollTop = container.scrollHeight
    }
    if (asked && container) {
      const bubble = [...container.querySelectorAll<HTMLElement>('[data-bubble]')].find(
        (element) => element.dataset.bubble === asked.key,
      )
      if (bubble) flyFromComposer(bubble)
    }
  }, [messages])

  function handleScroll() {
    const container = containerRef.current
    if (!container) return
    const distance = container.scrollHeight - container.scrollTop - container.clientHeight
    stickToBottom.current = distance < NEAR_BOTTOM_PX
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      role="log"
      aria-live="off"
      aria-label="Conversación"
      className="flex-1 overflow-x-hidden overflow-y-auto px-4 pt-4 pb-8"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-7">
        {messages.map((message) =>
          message.role === 'user' ? (
            <div key={message.key} className="flex justify-end">
              <p
                data-bubble={message.key}
                className="bg-sunken max-w-[85%] rounded-3xl px-5 py-3 break-words whitespace-pre-wrap"
              >
                <span className="sr-only">Tú: </span>
                {message.content}
              </p>
            </div>
          ) : (
            <AssistantMessage
              key={message.key}
              message={message}
              onRate={(stars) => {
                onRate(message.key, stars)
              }}
              onFeedback={onFeedback && ((feedback) => onFeedback(message.key, feedback))}
            />
          ),
        )}
      </div>
    </div>
  )
}
