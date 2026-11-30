import { useCallback, useEffect, useRef, useState } from 'react'

import {
  ChatError,
  type Answer,
  type ConversationAccess,
  type ConversationSummary,
  type Message,
  type Source,
  type Stars,
} from '@/domain'
import { useServices } from '@/interfaces/services'

export interface ChatMessageView {
  /** Identificador local, estable mientras el mensaje está en pantalla. */
  readonly key: string
  readonly role: 'user' | 'assistant'
  readonly content: string
  readonly status: 'streaming' | 'complete'
  readonly sources: readonly Source[]
  /** Identificador del backend; solo existe cuando la respuesta terminó. */
  readonly messageId?: string
  readonly rating?: Stars
}

export interface UseChatOptions {
  /** Se llama cuando el backend confirma una respuesta y la conversación quedó guardada. */
  readonly onConversationSaved?: () => void
}

function toChatError(error: unknown): ChatError {
  if (error instanceof ChatError) return error
  return new ChatError('unexpected', 'Ocurrió un error inesperado. Inténtalo de nuevo.', {
    cause: error,
  })
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function fromHistory(messages: readonly Message[]): ChatMessageView[] {
  return messages.map((message) => ({
    key: message.id,
    role: message.role,
    content: message.content,
    status: 'complete',
    sources: [],
    ...(message.role === 'assistant' && { messageId: message.id }),
  }))
}

export function useChat({ onConversationSaved }: UseChatOptions = {}) {
  const { sendMessage, loadConversation, rateMessage } = useServices()

  const [messages, setMessages] = useState<readonly ChatMessageView[]>([])
  const [conversation, setConversation] = useState<ConversationAccess | undefined>()
  const [isStreaming, setStreaming] = useState(false)
  const [isLoadingHistory, setLoadingHistory] = useState(false)
  const [error, setError] = useState<ChatError | undefined>()
  const [canRetry, setCanRetry] = useState(false)

  const abortRef = useRef<AbortController | undefined>(undefined)
  const conversationRef = useRef<ConversationAccess | undefined>(undefined)
  const lastQuestionRef = useRef<string | undefined>(undefined)
  const counterRef = useRef(0)
  const savedRef = useRef(onConversationSaved)

  useEffect(() => {
    savedRef.current = onConversationSaved
  }, [onConversationSaved])

  useEffect(
    () => () => {
      abortRef.current?.abort()
    },
    [],
  )

  const nextKey = useCallback((prefix: string) => {
    counterRef.current += 1
    return `${prefix}-${String(counterRef.current)}`
  }, [])

  const updateMessage = useCallback((key: string, change: Partial<ChatMessageView>) => {
    setMessages((current) =>
      current.map((message) => (message.key === key ? { ...message, ...change } : message)),
    )
  }, [])

  const applyConversation = useCallback((next: ConversationAccess | undefined) => {
    conversationRef.current = next
    setConversation(next)
  }, [])

  const send = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim()
      if (question === '' || abortRef.current) return

      const controller = new AbortController()
      abortRef.current = controller
      lastQuestionRef.current = question
      setCanRetry(false)
      setError(undefined)
      setStreaming(true)

      const userKey = nextKey('user')
      const assistantKey = nextKey('assistant')
      setMessages((current) => [
        ...current,
        { key: userKey, role: 'user', content: question, status: 'complete', sources: [] },
        { key: assistantKey, role: 'assistant', content: '', status: 'streaming', sources: [] },
      ])

      let text = ''
      try {
        const stream = sendMessage.execute({
          question,
          conversation: conversationRef.current,
          signal: controller.signal,
        })
        let answer: Answer
        for (;;) {
          const next = await stream.next()
          if (next.done) {
            answer = next.value
            break
          }
          text += next.value
          updateMessage(assistantKey, { content: text })
        }

        applyConversation({ id: answer.conversationId, token: answer.conversationToken })
        updateMessage(assistantKey, {
          content: answer.text,
          status: 'complete',
          sources: answer.sources,
          messageId: answer.messageId,
        })
        savedRef.current?.()
      } catch (caught) {
        if (isAbort(caught)) {
          // La persona detuvo la respuesta: se conserva lo recibido hasta ese momento.
          setMessages((current) =>
            text === ''
              ? current.filter((message) => message.key !== assistantKey)
              : current.map((message) =>
                  message.key === assistantKey ? { ...message, status: 'complete' } : message,
                ),
          )
        } else {
          setMessages((current) => current.filter((message) => message.key !== assistantKey))
          setCanRetry(true)
          setError(toChatError(caught))
        }
      } finally {
        abortRef.current = undefined
        setStreaming(false)
      }
    },
    [applyConversation, nextKey, sendMessage, updateMessage],
  )

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  /** Reintenta la última consulta que falló, sin duplicar el mensaje de la persona. */
  const retry = useCallback(async () => {
    const question = lastQuestionRef.current
    if (question === undefined) return
    setMessages((current) => {
      const lastUser = current.map((message) => message.role).lastIndexOf('user')
      return lastUser === -1 ? current : current.slice(0, lastUser)
    })
    await send(question)
  }, [send])

  const reset = useCallback(() => {
    abortRef.current?.abort()
    applyConversation(undefined)
    lastQuestionRef.current = undefined
    setCanRetry(false)
    setMessages([])
    setError(undefined)
  }, [applyConversation])

  const open = useCallback(
    async (summary: ConversationSummary) => {
      abortRef.current?.abort()
      lastQuestionRef.current = undefined
      setCanRetry(false)
      setError(undefined)
      setMessages([])
      applyConversation({ id: summary.id, token: summary.token })
      setLoadingHistory(true)
      try {
        const history = await loadConversation.execute(summary.id)
        setMessages(fromHistory(history))
      } catch (caught) {
        applyConversation(undefined)
        setError(toChatError(caught))
        savedRef.current?.()
      } finally {
        setLoadingHistory(false)
      }
    },
    [applyConversation, loadConversation],
  )

  const rate = useCallback(
    async (key: string, stars: number) => {
      const target = conversationRef.current
      const message = messages.find((item) => item.key === key)
      if (!target || message?.messageId === undefined) return
      setError(undefined)
      try {
        await rateMessage.execute(target, message.messageId, stars)
        updateMessage(key, { rating: stars as Stars })
      } catch (caught) {
        setError(toChatError(caught))
      }
    },
    [messages, rateMessage, updateMessage],
  )

  const dismissError = useCallback(() => {
    setError(undefined)
  }, [])

  return {
    messages,
    conversation,
    isStreaming,
    isLoadingHistory,
    error,
    canRetry,
    send,
    stop,
    retry,
    reset,
    open,
    rate,
    dismissError,
  }
}
