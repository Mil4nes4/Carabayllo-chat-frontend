import { describe, expect, it } from 'vitest'

import { parseServerSentEvents, type ServerSentEvent } from './sse'

function streamOf(...chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
      controller.close()
    },
  })
}

async function collect(body: ReadableStream<Uint8Array>): Promise<ServerSentEvent[]> {
  const events: ServerSentEvent[] = []
  for await (const event of parseServerSentEvents(body)) events.push(event)
  return events
}

describe('parseServerSentEvents', () => {
  it('parses complete events', async () => {
    const events = await collect(
      streamOf('event: delta\ndata: {"text":"Hola"}\n\nevent: complete\ndata: {}\n\n'),
    )

    expect(events).toEqual([
      { event: 'delta', data: '{"text":"Hola"}' },
      { event: 'complete', data: '{}' },
    ])
  })

  it('reassembles events split across chunks', async () => {
    const events = await collect(streamOf('event: del', 'ta\ndata: {"te', 'xt":"a"}\n', '\n'))

    expect(events).toEqual([{ event: 'delta', data: '{"text":"a"}' }])
  })

  it('keeps multibyte characters split across chunks intact', async () => {
    const bytes = new TextEncoder().encode('event: delta\ndata: ñandú\n\n')
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 15))
        controller.enqueue(bytes.slice(15))
        controller.close()
      },
    })

    expect(await collect(body)).toEqual([{ event: 'delta', data: 'ñandú' }])
  })

  it('supports CRLF line endings and multiple data lines', async () => {
    const events = await collect(streamOf('event: delta\r\ndata: uno\r\ndata: dos\r\n\r\n'))

    expect(events).toEqual([{ event: 'delta', data: 'uno\ndos' }])
  })

  it('defaults the event name to "message" and ignores comments', async () => {
    const events = await collect(streamOf(': keep-alive\n\ndata: x\n\n'))

    expect(events).toEqual([{ event: 'message', data: 'x' }])
  })

  it('emits a final event that is not followed by a blank line', async () => {
    const events = await collect(streamOf('event: complete\ndata: {}'))

    expect(events).toEqual([{ event: 'complete', data: '{}' }])
  })

  it('returns nothing for an empty stream', async () => {
    expect(await collect(streamOf())).toEqual([])
  })
})
