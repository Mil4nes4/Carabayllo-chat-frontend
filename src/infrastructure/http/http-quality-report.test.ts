import { describe, expect, it, vi } from 'vitest'

import { QualityError } from '@/domain'

import { HttpChatGateway } from './http-chat-gateway'
import { HttpQualityReport } from './http-quality-report'

const BODY = {
  days: 7,
  questions: 412,
  rated: 163,
  average_stars: 4.1,
  low_rated: 20,
  no_information: 31,
  out_of_scope: 4,
  distribution: [
    { stars: 1, count: 8 },
    { stars: 5, count: 70 },
  ],
  worst: [
    {
      question: '¿Cuánto cuesta el permiso de mototaxi?',
      stars: 1,
      reason: 'outdated',
      comment: null,
      rated_at: '2026-12-01T15:00:00Z',
    },
    { question: 'Otra', stars: 2, reason: 'nuevo', comment: 'x', rated_at: '2026-12-01T15:00:00Z' },
  ],
  unanswered: [{ question: 'Bolsa de trabajo', count: 7, last_asked_at: '2026-11-30T10:00:00Z' }],
}

function respond(status: number, body: unknown = {}) {
  return vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
}

describe('HttpQualityReport', () => {
  it('sends the key and maps the summary', async () => {
    const fetchFn = respond(200, BODY)
    const summary = await new HttpQualityReport('http://api/', fetchFn).summary(7, 'clave')

    expect(fetchFn).toHaveBeenCalledWith('http://api/quality/summary?days=7', {
      headers: { 'X-Quality-Key': 'clave' },
    })
    expect(summary.averageStars).toBe(4.1)
    expect(summary.worst[0]).toMatchObject({ reason: 'outdated', comment: undefined })
    expect(summary.worst[1]?.reason).toBeUndefined()
    expect(summary.unanswered[0]?.lastAskedAt).toBeInstanceOf(Date)
  })

  it.each([
    [401, 'unauthorized'],
    [403, 'unauthorized'],
    [404, 'disabled'],
    [500, 'unavailable'],
  ])('maps status %i to %s', async (status, code) => {
    const report = new HttpQualityReport('http://api', respond(status))
    await expect(report.summary(7, 'clave')).rejects.toMatchObject({ code })
  })

  it('reports network failures as unavailable', async () => {
    const report = new HttpQualityReport('http://api', vi.fn().mockRejectedValue(new TypeError()))
    await expect(report.summary(7, 'clave')).rejects.toBeInstanceOf(QualityError)
  })
})

describe('HttpChatGateway.sendRatingFeedback', () => {
  it('patches the rating with the conversation token', async () => {
    const fetchFn = respond(200, {})
    const gateway = new HttpChatGateway({ baseUrl: 'http://api', fetch: fetchFn })
    await gateway.sendRatingFeedback({ id: 'c', token: 't' }, 'm 1', {
      reason: 'confusing',
      comment: 'No entendí',
    })
    expect(fetchFn).toHaveBeenCalledWith('http://api/messages/m%201/rating', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Conversation-Token': 't' },
      body: JSON.stringify({ reason: 'confusing', comment: 'No entendí' }),
    })
  })
})
