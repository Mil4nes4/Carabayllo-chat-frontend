import { useCallback, useEffect, useState } from 'react'

import type { ConversationSummary } from '@/domain'
import { useServices } from '@/interfaces/services'

export function useConversations() {
  const { listConversations, deleteConversation } = useServices()
  const [conversations, setConversations] = useState<readonly ConversationSummary[]>([])
  const [version, setVersion] = useState(0)

  const refresh = useCallback(() => {
    setVersion((current) => current + 1)
  }, [])

  const remove = useCallback(
    async (id: string) => {
      await deleteConversation.execute(id)
      refresh()
    },
    [deleteConversation, refresh],
  )

  useEffect(() => {
    let active = true
    listConversations
      .execute()
      .then((items) => {
        if (active) setConversations(items)
      })
      .catch(() => {
        // Sin historial local la app sigue funcionando: solo se oculta la lista.
        if (active) setConversations([])
      })
    return () => {
      active = false
    }
  }, [listConversations, version])

  return { conversations, refresh, remove }
}
