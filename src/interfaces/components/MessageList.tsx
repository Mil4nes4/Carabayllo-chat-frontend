import { useEffect, useRef } from 'react'

import type { RatingFeedback, Stars } from '@/domain'
import type { ChatMessageView } from '@/interfaces/chat/useChat'

import { AssistantMessage } from './AssistantMessage'

const NEAR_BOTTOM_PX = 120

export interface MessageListProps {
  messages: readonly ChatMessageView[]
  onRate: (key: string, stars: Stars) => void
  onFeedback?: ((key: string, feedback: RatingFeedback) => Promise<void>) | undefined
}

export function MessageList({ messages, onRate, onFeedback }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stickToBottom = useRef(true)

  // Solo sigue el final si la persona no se desplazó hacia arriba a leer.
  useEffect(() => {
    const container = containerRef.current
    // Un mensaje nuevo de la persona siempre se muestra, aunque estuviera leyendo más arriba.
    if (messages.at(-1)?.role === 'user') stickToBottom.current = true
    if (container && stickToBottom.current) {
      container.scrollTop = container.scrollHeight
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
              <p className="bg-sunken max-w-[85%] rounded-3xl px-5 py-3 break-words whitespace-pre-wrap">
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
