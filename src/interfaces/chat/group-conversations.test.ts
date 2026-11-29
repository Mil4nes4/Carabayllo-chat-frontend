import { describe, expect, it } from 'vitest'

import type { ConversationSummary } from '@/domain'

import { groupConversations } from './group-conversations'

const NOW = new Date(2026, 10, 29, 15, 0)

function conversation(id: string, updatedAt: Date): ConversationSummary {
  return { id, token: 't', title: id, updatedAt }
}

describe('groupConversations', () => {
  it('groups by age and drops empty groups', () => {
    const groups = groupConversations(
      [
        conversation('hoy', new Date(2026, 10, 29, 9, 0)),
        conversation('ayer', new Date(2026, 10, 28, 23, 59)),
        conversation('semana', new Date(2026, 10, 23, 12, 0)),
        conversation('antigua', new Date(2026, 9, 1)),
      ],
      NOW,
    )

    expect(groups.map((g) => [g.label, g.conversations.map((c) => c.id)])).toEqual([
      ['Hoy', ['hoy']],
      ['Ayer', ['ayer']],
      ['Últimos 7 días', ['semana']],
      ['Anteriores', ['antigua']],
    ])
  })

  it('returns no groups when there are no conversations', () => {
    expect(groupConversations([], NOW)).toEqual([])
  })

  it('keeps the received order inside a group', () => {
    const groups = groupConversations(
      [conversation('b', new Date(2026, 10, 29, 12)), conversation('a', new Date(2026, 10, 29, 8))],
      NOW,
    )

    expect(groups[0]?.conversations.map((c) => c.id)).toEqual(['b', 'a'])
  })
})
