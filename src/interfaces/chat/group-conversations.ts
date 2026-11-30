import type { ConversationSummary } from '@/domain'

export interface ConversationGroup {
  readonly label: string
  readonly conversations: readonly ConversationSummary[]
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

const DAY_MS = 24 * 60 * 60 * 1000

/** Agrupa por antigüedad (Hoy, Ayer, Últimos 7 días, Anteriores) conservando el orden recibido. */
export function groupConversations(
  conversations: readonly ConversationSummary[],
  now: Date = new Date(),
): ConversationGroup[] {
  const today = startOfDay(now)
  const buckets: [string, ConversationSummary[]][] = [
    ['Hoy', []],
    ['Ayer', []],
    ['Últimos 7 días', []],
    ['Anteriores', []],
  ]

  for (const conversation of conversations) {
    const age = Math.round((today - startOfDay(conversation.updatedAt)) / DAY_MS)
    const index = age <= 0 ? 0 : age === 1 ? 1 : age <= 7 ? 2 : 3
    buckets[index]?.[1].push(conversation)
  }

  return buckets
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, conversations: items }))
}
