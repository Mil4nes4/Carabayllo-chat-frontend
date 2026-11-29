import { describe, expect, it } from 'vitest'

import { RateMessage } from './rate-message'
import { FakeChatGateway } from './testing/fakes'

const CONVERSATION = { id: 'conv-1', token: 'token-1' }

describe('RateMessage', () => {
  it.each([1, 3, 5])('forwards a valid rating of %i stars', async (stars) => {
    const gateway = new FakeChatGateway()

    await new RateMessage(gateway).execute(CONVERSATION, 'msg-1', stars)

    expect(gateway.ratings).toEqual([{ conversation: CONVERSATION, messageId: 'msg-1', stars }])
  })

  it.each([0, 6, 2.5, Number.NaN])('rejects an invalid rating (%s)', async (stars) => {
    const gateway = new FakeChatGateway()

    await expect(
      new RateMessage(gateway).execute(CONVERSATION, 'msg-1', stars),
    ).rejects.toMatchObject({ code: 'invalid_rating' })
    expect(gateway.ratings).toHaveLength(0)
  })
})
