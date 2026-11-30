import { Plus, Trash2, X } from 'lucide-react'
import { useEffect } from 'react'

import type { ConversationSummary } from '@/domain'
import { groupConversations } from '@/interfaces/chat/group-conversations'

import { Button } from './ui/Button'
import { cx } from './ui/cx'
import { IconButton } from './ui/IconButton'

export interface SidebarProps {
  conversations: readonly ConversationSummary[]
  activeId: string | undefined
  isOpen: boolean
  onClose: () => void
  onNew: () => void
  onSelect: (conversation: ConversationSummary) => void
  onDelete: (conversation: ConversationSummary) => void
}

export function Sidebar({
  conversations,
  activeId,
  isOpen,
  onClose,
  onNew,
  onSelect,
  onDelete,
}: SidebarProps) {
  const groups = groupConversations(conversations)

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
          className="bg-ink/40 fixed inset-0 z-30 md:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}
      <aside
        id="sidebar"
        aria-label="Historial de consultas"
        className={cx(
          'border-line bg-surface fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r',
          'transition-transform duration-200 md:static md:translate-x-0',
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full md:visible',
        )}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2 md:hidden">
          <span className="font-semibold">Historial</span>
          <IconButton
            label="Cerrar historial"
            icon={<X size={20} strokeWidth={1.5} />}
            onClick={onClose}
          />
        </div>

        <div className="p-3">
          <Button variant="secondary" className="w-full justify-start" onClick={onNew}>
            <Plus size={18} strokeWidth={1.5} aria-hidden="true" />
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
                <h2 className="text-ink-muted px-2 pb-1 text-xs font-medium">{group.label}</h2>
                <ul className="space-y-0.5">
                  {group.conversations.map((conversation) => (
                    <li key={conversation.id} className="group relative">
                      <button
                        type="button"
                        aria-current={conversation.id === activeId ? 'true' : undefined}
                        onClick={() => {
                          onSelect(conversation)
                        }}
                        className={cx(
                          'rounded-control w-full truncate px-2 py-2 pr-10 text-left text-sm transition-colors',
                          conversation.id === activeId
                            ? 'bg-brand-soft text-ink font-medium'
                            : 'text-ink hover:bg-sunken',
                        )}
                      >
                        {conversation.title}
                      </button>
                      <IconButton
                        label={`Eliminar consulta: ${conversation.title}`}
                        icon={<Trash2 size={16} strokeWidth={1.5} />}
                        onClick={() => {
                          onDelete(conversation)
                        }}
                        className="absolute top-1/2 right-1 size-8 -translate-y-1/2 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </nav>

        <p className="border-line text-ink-muted border-t p-4 text-xs">
          Las respuestas son orientativas. Verifica la información en la Municipalidad de
          Carabayllo.
        </p>
      </aside>
    </>
  )
}
