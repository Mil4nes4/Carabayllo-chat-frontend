import { useCallback, useEffect, useRef, useState } from 'react'

import type { ConversationSummary } from '@/domain'
import { useChat } from '@/interfaces/chat/useChat'
import { CollageStart } from '@/interfaces/components/CollageStart'
import { useConversations } from '@/interfaces/chat/useConversations'
import { Composer } from '@/interfaces/components/Composer'
import { ErrorNotice } from '@/interfaces/components/ErrorNotice'
import { Header } from '@/interfaces/components/Header'
import { MessageList } from '@/interfaces/components/MessageList'
import { Sidebar } from '@/interfaces/components/Sidebar'
import { SourcesColumn } from '@/interfaces/components/SourcesColumn'
import { Skeleton } from '@/interfaces/components/ui/Skeleton'
import { Welcome } from '@/interfaces/components/Welcome'
import { useMediaQuery } from '@/interfaces/hooks/useMediaQuery'
import { motionAllowed } from '@/interfaces/motion/environment'
import { navigate } from '@/interfaces/routing/routes'
import { OfflineBanner } from '@/interfaces/site/SiteLayout'

/** Lo que tardan las fotos del collage en dispersarse antes de dejar solo la conversación. */
const COLLAGE_LEAVE_MS = 760

type CollageState = 'on' | 'leaving' | 'off'

export interface ChatPageProps {
  readonly initialQuestion?: string | undefined
  /** Se llegó por la pantalla inicial (`/preguntar`): se muestra el collage antes de preguntar. */
  readonly start?: boolean | undefined
}

export function ChatPage({ initialQuestion, start = false }: ChatPageProps = {}) {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const [collage, setCollage] = useState<CollageState>(start && !initialQuestion ? 'on' : 'off')
  const [fromCollage, setFromCollage] = useState(false)
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false)
  // Con 96rem o más hay sitio para una columna con las fuentes de la respuesta en pantalla.
  const isWide = useMediaQuery('(min-width: 96rem)')
  const leaveTimer = useRef<number | undefined>(undefined)
  useEffect(
    () => () => {
      window.clearTimeout(leaveTimer.current)
    },
    [],
  )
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

  // Primera pregunta desde el collage: se envía de inmediato y, mientras llega la respuesta, las
  // fotos se dispersan y el titular se encoge sobre la conversación.
  function askFromCollage(question: string) {
    navigate({ name: 'chat' }, { replace: true })
    void send(question)
    setFromCollage(true)
    if (!motionAllowed()) {
      setCollage('off')
      return
    }
    setCollage('leaving')
    leaveTimer.current = window.setTimeout(() => {
      setCollage('off')
    }, COLLAGE_LEAVE_MS)
  }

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
    // Al abrir una conversación guardada, el collage deja paso a ella sin animación.
    setCollage('off')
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
        collapsed={isSidebarCollapsed}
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
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => {
            setSidebarCollapsed((collapsed) => !collapsed)
          }}
        />

        <OfflineBanner />
        <div className="flex min-h-0 flex-1">
          <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            {collage !== 'off' && (
              <div
                key="collage"
                className={
                  collage === 'leaving' ? 'absolute inset-0 z-10 flex flex-col' : 'contents'
                }
              >
                <CollageStart leaving={collage === 'leaving'} onAsk={askFromCollage} />
              </div>
            )}
            {collage === 'on' ? null : chat.isLoadingHistory ? (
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

            {collage === 'off' && (
              <div className="composer-arrive shrink-0" data-arrive={fromCollage || undefined}>
                <Composer
                  isStreaming={chat.isStreaming}
                  disabled={chat.isLoadingHistory}
                  onSend={(question) => {
                    void chat.send(question)
                  }}
                  onStop={chat.stop}
                />
              </div>
            )}
          </main>
          {isWide && collage === 'off' && <SourcesColumn messages={chat.messages} />}
        </div>
      </div>
    </div>
  )
}
