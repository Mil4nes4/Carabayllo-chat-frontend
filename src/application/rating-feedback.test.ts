import { describe, expect, it, vi } from 'vitest'

import { ChatError, QualityError, type QualitySummary, type RatingReason } from '@/domain'

import { GetQualitySummary, SendRatingFeedback } from './rating-feedback'
import { FakeChatGateway } from './testing/fakes'

const conversation = { id: 'conv-1', token: 'token-1' }

describe('SendRatingFeedback', () => {
  it('sends the reason and a trimmed comment', async () => {
    const gateway = new FakeChatGateway()
    await new SendRatingFeedback(gateway).execute(conversation, 'msg-1', {
      reason: 'outdated',
      comment: '  El monto cambió en 2025  ',
    })
    expect(gateway.feedback).toEqual([
      { messageId: 'msg-1', feedback: { reason: 'outdated', comment: 'El monto cambió en 2025' } },
    ])
  })

  it('omits an empty comment', async () => {
    const gateway = new FakeChatGateway()
    await new SendRatingFeedback(gateway).execute(conversation, 'msg-1', {
      reason: 'confusing',
      comment: '   ',
    })
    expect(gateway.feedback[0]?.feedback).toEqual({ reason: 'confusing' })
  })

  it('rejects unknown reasons and long comments', async () => {
    const useCase = new SendRatingFeedback(new FakeChatGateway())
    await expect(
      useCase.execute(conversation, 'msg-1', { reason: 'otro' as RatingReason }),
    ).rejects.toBeInstanceOf(ChatError)
    await expect(
      useCase.execute(conversation, 'msg-1', { reason: 'incorrect', comment: 'a'.repeat(501) }),
    ).rejects.toThrow('hasta 500 caracteres')
  })
})

describe('GetQualitySummary', () => {
  const summary = { days: 7 } as QualitySummary

  it('asks the report with a trimmed key', async () => {
    const report = { summary: vi.fn().mockResolvedValue(summary) }
    await expect(new GetQualitySummary(report).execute(' clave ', 7)).resolves.toBe(summary)
    expect(report.summary).toHaveBeenCalledWith(7, 'clave', undefined)
  })

  it('requires a key and a valid period', async () => {
    const report = { summary: vi.fn() }
    const useCase = new GetQualitySummary(report)
    await expect(useCase.execute('', 7)).rejects.toBeInstanceOf(QualityError)
    await expect(useCase.execute('clave', 0)).rejects.toBeInstanceOf(RangeError)
    expect(report.summary).not.toHaveBeenCalled()
  })
})
