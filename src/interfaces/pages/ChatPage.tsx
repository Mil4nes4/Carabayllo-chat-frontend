import { useCallback, useEffect, useRef, useState } from 'react'

import type { ConversationSummary } from '@/domain'
import { useChat } from '@/interfaces/chat/useChat'
import { useConversations } from '@/interfaces/chat/useConversations'
import { Composer } from '@/interfaces/components/Composer'
import { ErrorNotice } from '@/interfaces/components/ErrorNotice'
import { Header } from '@/interfaces/components/Header'
import { MessageList } from '@/interfaces/components/MessageList'
import { Sidebar } from '@/interfaces/components/Sidebar'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { Welcome } from '@/interfaces/components/Welcome'
import { navigate } from '@/interfaces/routing/routes'
import { OfflineBanner } from '@/interfaces/site/SiteLayout'

export function ChatPage({ initialQuestion }: { initialQuestion?: string | undefined } = {}) {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const { conversations, refresh, remove } = useConversations()
  const chat = useChat({ onConversationSaved: refresh })

  // Pregunta escrita en la portada o en una ficha: se envía una sola vez y la URL vuelve a /chat
  // para que recargar la página no la repita.
  const sentInitial = useRef(false)
  const { send } = chat
  useEffect(() => {
    if (!initialQuestion || sentInitial.current) return
    sentInitial.current = true
    navigate({ name: 'chat' }, { replace: true })
    void send(initialQuestion)
  }, [initialQuestion, send])

  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
  }, [])

  // Al cerrar el cajón, el foco vuelve al botón que lo abrió.
  useEffect(() => {
    if (wasOpen.current && !isSidebarOpen) menuButtonRef.current?.focus()
    wasOpen.current = isSidebarOpen
  }, [isSidebarOpen])

  function handleNew() {
    chat.reset()
    closeSidebar()
  }

  function handleSelect(conversation: ConversationSummary) {
    closeSidebar()
    void chat.open(conversation)
  }

  async function handleDelete(conversation: ConversationSummary) {
    if (conversation.id === chat.conversation?.id) chat.reset()
    await remove(conversation.id)
  }

  const showWelcome = chat.messages.length === 0 && !chat.isLoadingHistory

  return (
    <div
      data-screen
      className="flex h-dvh overflow-hidden pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]"
    >
      <a
        href="#question"
        className="bg-action text-on-action rounded-control sr-only z-50 px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Ir al campo de consulta
      </a>
      <Sidebar
        conversations={conversations}
        activeId={chat.conversation?.id}
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
        onNew={handleNew}
        onSelect={handleSelect}
        onDelete={(conversation) => {
          void handleDelete(conversation)
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col" inert={isSidebarOpen}>
        <Header
          isSidebarOpen={isSidebarOpen}
          menuButtonRef={menuButtonRef}
          onOpenSidebar={() => {
            setSidebarOpen(true)
          }}
        />

        <OfflineBanner />
        <main className="flex min-h-0 flex-1 flex-col">
          {chat.isLoadingHistory ? (
            <div role="status" aria-label="Cargando conversación" className="flex-1 px-4 py-6">
              <div className="mx-auto max-w-3xl space-y-4">
                <Skeleton className="ml-auto h-10 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </div>
          ) : showWelcome ? (
            <Welcome
              onPick={(question) => {
                void chat.send(question)
              }}
            />
          ) : (
            <MessageList
              messages={chat.messages}
              onRate={(key, stars) => {
                void chat.rate(key, stars)
              }}
              onFeedback={chat.sendFeedback}
            />
          )}

          {chat.error && (
            <div className="px-3 pb-3">
              <ErrorNotice
                error={chat.error}
                onRetry={
                  chat.canRetry
                    ? () => {
                        void chat.retry()
                      }
                    : undefined
                }
                onDismiss={chat.dismissError}
              />
            </div>
          )}

          <p role="status" className="sr-only">
            {chat.announcement}
          </p>

          <Composer
            isStreaming={chat.isStreaming}
            disabled={chat.isLoadingHistory}
            onSend={(question) => {
              void chat.send(question)
            }}
            onStop={chat.stop}
          />
        </main>
      </div>
    </div>
  )
}
