import { useState } from 'react'

import { useConversations } from '@/interfaces/chat/useConversations'
import { Header } from '@/interfaces/components/Header'
import { Sidebar } from '@/interfaces/components/Sidebar'

export function ChatPage() {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const { conversations, remove } = useConversations()

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar
        conversations={conversations}
        activeId={undefined}
        isOpen={isSidebarOpen}
        onClose={() => {
          setSidebarOpen(false)
        }}
        onNew={() => {
          setSidebarOpen(false)
        }}
        onSelect={() => {
          setSidebarOpen(false)
        }}
        onDelete={(conversation) => {
          void remove(conversation.id)
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenSidebar={() => {
            setSidebarOpen(true)
          }}
        />
        <main className="flex-1 overflow-y-auto" />
      </div>
    </div>
  )
}
