import { SquarePen, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import type { ConversationSummary } from '@/domain'
import { groupConversations } from '@/interfaces/chat/group-conversations'

import { Button } from './ui/Button'
import { cx } from './ui/cx'
import { IconButton } from './ui/IconButton'
import { Isotype } from './ui/Isotype'

export interface SidebarProps {
  conversations: readonly ConversationSummary[]
  activeId: string | undefined
  isOpen: boolean
  /** En escritorio, el historial se oculta para dar más ancho a la conversación. */
  collapsed?: boolean | undefined
  onClose: () => void
  onNew: () => void
  onSelect: (conversation: ConversationSummary) => void
  onDelete: (conversation: ConversationSummary) => void
}

export function Sidebar({
  conversations,
  activeId,
  isOpen,
  collapsed = false,
  onClose,
  onNew,
  onSelect,
  onDelete,
}: SidebarProps) {
  const groups = groupConversations(conversations)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | undefined>()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Al abrir el cajón en móvil, el foco pasa al cajón para que el teclado no siga en el chat tapado.
  useEffect(() => {
    if (isOpen) closeButtonRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen, onClose])

  return (
    <>
      {isOpen && (
        <div
          className="bg-scrim fixed inset-0 z-30 md:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}
      <aside
        id="sidebar"
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label="Historial de consultas"
        className={cx(
          'bg-sidebar fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col pb-[env(safe-area-inset-bottom)] max-md:pl-[env(safe-area-inset-left)] md:w-64',
          'transition-transform duration-200 md:static md:translate-x-0',
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full md:visible',
          collapsed && !isOpen && 'md:hidden',
        )}
      >
        <div className="flex items-center gap-2.5 px-4 pt-4 pb-2">
          <Isotype className="size-7" />
          <span className="flex-1 font-medium">Carabayllo</span>
          <IconButton
            ref={closeButtonRef}
            label="Cerrar historial"
            icon={<X size={20} strokeWidth={1.5} />}
            onClick={onClose}
            className="md:hidden"
          />
        </div>

        <div className="p-3">
          <Button
            variant="ghost"
            className="bg-sidebar-item hover:bg-brand-soft w-full justify-start rounded-full px-4"
            onClick={onNew}
          >
            <SquarePen size={18} strokeWidth={1.5} aria-hidden="true" />
            Nueva consulta
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {groups.length === 0 ? (
            <p className="text-ink-muted px-2 py-3 text-sm">
              Tus consultas aparecerán aquí para que puedas retomarlas.
            </p>
          ) : (
            groups.map((group) => (
              <section key={group.label} className="mt-4 first:mt-0">
                <h2 className="text-ink-muted px-3 pt-1 pb-1.5 text-xs font-medium">
                  {group.label}
                </h2>
                <ul className="space-y-0.5">
                  {group.conversations.map((conversation) => (
                    <li key={conversation.id} className="group relative">
                      {pendingDeleteId === conversation.id ? (
                        <div
                          role="group"
                          aria-label={`Eliminar consulta: ${conversation.title}`}
                          className="border-danger/40 bg-danger-soft rounded-xl border p-2"
                        >
                          <p className="mb-2 text-sm">¿Eliminar esta consulta?</p>
                          <div className="flex gap-2">
                            <Button
                              variant="secondary"
                              className="h-9 flex-1 px-2"
                              onClick={() => {
                                setPendingDeleteId(undefined)
                              }}
                            >
                              Cancelar
                            </Button>
                            <Button
                              className="bg-danger hover:bg-danger h-9 flex-1 px-2 hover:opacity-90"
                              aria-label="Confirmar eliminación"
                              onClick={() => {
                                setPendingDeleteId(undefined)
                                onDelete(conversation)
                              }}
                            >
                              Eliminar
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            aria-current={conversation.id === activeId ? 'true' : undefined}
                            onClick={() => {
                              onSelect(conversation)
                            }}
                            className={cx(
                              'w-full truncate rounded-xl px-3 py-2 pr-10 text-left text-sm transition-colors duration-150',
                              conversation.id === activeId
                                ? 'bg-sidebar-item text-ink font-medium'
                                : 'text-ink hover:bg-sidebar-item/60',
                            )}
                          >
                            {conversation.title}
                          </button>
                          <IconButton
                            label={`Eliminar consulta: ${conversation.title}`}
                            icon={<Trash2 size={16} strokeWidth={1.5} />}
                            onClick={() => {
                              setPendingDeleteId(conversation.id)
                            }}
                            className="absolute top-1/2 right-1 size-11 -translate-y-1/2 focus-visible:opacity-100 md:size-8 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100"
                          />
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </nav>

        <p className="text-ink-muted p-4 text-xs">
          Las respuestas son orientativas. Verifica la información en la Municipalidad de
          Carabayllo.
        </p>
      </aside>
    </>
  )
}
