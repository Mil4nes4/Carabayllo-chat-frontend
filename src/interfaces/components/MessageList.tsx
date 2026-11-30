import { useEffect, useRef } from 'react'

import type { Stars } from '@/domain'
import type { ChatMessageView } from '@/interfaces/chat/useChat'

import { AssistantMessage } from './AssistantMessage'

const NEAR_BOTTOM_PX = 120

export interface MessageListProps {
  messages: readonly ChatMessageView[]
  onRate: (key: string, stars: Stars) => void
}

export function MessageList({ messages, onRate }: MessageListProps) {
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
      className="flex-1 overflow-x-hidden overflow-y-auto px-4 py-6"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        {messages.map((message) =>
          message.role === 'user' ? (
            <div key={message.key} className="flex justify-end">
              <p className="bg-brand-soft rounded-panel max-w-[85%] px-4 py-2.5 break-words whitespace-pre-wrap">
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
            />
          ),
        )}
      </div>
    </div>
  )
}
