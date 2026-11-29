export interface ServerSentEvent {
  readonly event: string
  readonly data: string
}

/**
 * Lee un flujo de Server-Sent Events y emite cada evento completo.
 * Soporta fragmentos partidos en cualquier punto, saltos CRLF y varias líneas `data`.
 */
export async function* parseServerSentEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<ServerSentEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    for (;;) {
      const { done, value } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      if (done) break

      const blocks = splitBlocks(buffer)
      buffer = blocks.pending
      for (const block of blocks.complete) {
        const parsed = parseBlock(block)
        if (parsed) yield parsed
      }
    }

    const last = parseBlock(buffer)
    if (last) yield last
  } finally {
    await reader.cancel().catch(() => undefined)
  }
}

function splitBlocks(buffer: string): { complete: string[]; pending: string } {
  const normalized = buffer.replace(/\r\n|\r/g, '\n')
  const parts = normalized.split('\n\n')
  const pending = parts.pop() ?? ''
  return { complete: parts, pending }
}

function parseBlock(block: string): ServerSentEvent | undefined {
  let event = 'message'
  const data: string[] = []

  for (const line of block.replace(/\r\n|\r/g, '\n').split('\n')) {
    if (line === '' || line.startsWith(':')) continue
    const separator = line.indexOf(':')
    const field = separator === -1 ? line : line.slice(0, separator)
    const raw = separator === -1 ? '' : line.slice(separator + 1)
    const value = raw.startsWith(' ') ? raw.slice(1) : raw

    if (field === 'event') event = value
    else if (field === 'data') data.push(value)
  }

  return data.length === 0 ? undefined : { event, data: data.join('\n') }
}
