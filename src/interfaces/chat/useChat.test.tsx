import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { buildAnswer } from '@/application/testing/fakes'
import { ChatError } from '@/domain'
import { ServicesProvider } from '@/interfaces/ServicesProvider'
import { createTestEnvironment, type TestEnvironment } from '@/interfaces/testing/render-app'

import { useChat } from './useChat'

function setup(environment: TestEnvironment = createTestEnvironment()) {
  const onConversationSaved = vi.fn()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider services={environment.services}>{children}</ServicesProvider>
  )
  const view = renderHook(() => useChat({ onConversationSaved }), { wrapper })
  return { ...view, environment, onConversationSaved }
}

describe('useChat', () => {
  it('shows the user message and the streamed assistant answer', async () => {
    const { result, onConversationSaved } = setup()

    await act(() => result.current.send('  ¿Horario de atención?  '))

    expect(result.current.messages).toMatchObject([
      { role: 'user', content: '¿Horario de atención?', status: 'complete' },
      {
        role: 'assistant',
        content: 'Respuesta completa',
        status: 'complete',
        messageId: 'msg-1',
        sources: [{ document: 'TUPA.pdf', page: 3 }],
      },
    ])
    expect(result.current.conversation).toEqual({ id: 'conv-1', token: 'token-1' })
    expect(result.current.isStreaming).toBe(false)
    expect(onConversationSaved).toHaveBeenCalledOnce()
  })

  it('ignores blank questions', async () => {
    const { result, environment } = setup()

    await act(() => result.current.send('   '))

    expect(result.current.messages).toEqual([])
    expect(environment.gateway.requests).toHaveLength(0)
  })

  it('continues the same conversation on the next question', async () => {
    const { result, environment } = setup()

    await act(() => result.current.send('Primera'))
    await act(() => result.current.send('Segunda'))

    expect(environment.gateway.requests[1]?.conversation).toEqual({
      id: 'conv-1',
      token: 'token-1',
    })
    expect(result.current.messages).toHaveLength(4)
  })

  it('reports a failure, drops the empty answer and keeps the question', async () => {
    const environment = createTestEnvironment()
    environment.gateway.chunks = []
    environment.gateway.streamError = new ChatError('service_unavailable', 'caído')
    const { result } = setup(environment)

    await act(() => result.current.send('Hola'))

    expect(result.current.error?.code).toBe('service_unavailable')
    expect(result.current.messages).toMatchObject([{ role: 'user', content: 'Hola' }])
    expect(result.current.isStreaming).toBe(false)
  })

  it('retries the failed question without duplicating it', async () => {
    const environment = createTestEnvironment()
    environment.gateway.chunks = []
    environment.gateway.streamError = new ChatError('network', 'sin conexión')
    const { result } = setup(environment)
    await act(() => result.current.send('Hola'))

    environment.gateway.streamError = undefined
    await act(() => result.current.retry())

    expect(result.current.error).toBeUndefined()
    expect(result.current.messages.map((m) => m.role)).toEqual(['user', 'assistant'])
    expect(environment.gateway.requests).toHaveLength(2)
  })

  it('clears everything on reset', async () => {
    const { result } = setup()
    await act(() => result.current.send('Hola'))

    act(() => {
      result.current.reset()
    })

    expect(result.current.messages).toEqual([])
    expect(result.current.conversation).toBeUndefined()
  })

  it('opens a stored conversation and loads its history', async () => {
    const environment = createTestEnvironment()
    environment.gateway.history = [
      { id: 'u1', role: 'user', content: 'Hola', createdAt: new Date(), sources: [] },
      { id: 'a1', role: 'assistant', content: 'Buen día', createdAt: new Date(), sources: [] },
    ]
    const summary = { id: 'conv-9', token: 't9', title: 'Hola', updatedAt: new Date() }
    await environment.store.save(summary)
    const { result } = setup(environment)

    await act(() => result.current.open(summary))

    expect(result.current.conversation).toEqual({ id: 'conv-9', token: 't9' })
    expect(result.current.messages).toMatchObject([
      { role: 'user', content: 'Hola' },
      { role: 'assistant', content: 'Buen día', messageId: 'a1' },
    ])
  })

  it('reports an error and leaves the conversation when history cannot be loaded', async () => {
    const environment = createTestEnvironment()
    environment.gateway.historyError = new ChatError('forbidden', 'sin acceso')
    const summary = { id: 'conv-9', token: 't9', title: 'Hola', updatedAt: new Date() }
    await environment.store.save(summary)
    const { result, onConversationSaved } = setup(environment)

    await act(() => result.current.open(summary))

    expect(result.current.error?.code).toBe('forbidden')
    expect(result.current.conversation).toBeUndefined()
    expect(onConversationSaved).toHaveBeenCalled()
  })

  it('rates a finished answer', async () => {
    const { result, environment } = setup()
    await act(() => result.current.send('Hola'))
    const answerKey = result.current.messages[1]?.key ?? ''

    await act(() => result.current.rate(answerKey, 4))

    expect(environment.gateway.ratings).toEqual([
      { conversation: { id: 'conv-1', token: 'token-1' }, messageId: 'msg-1', stars: 4 },
    ])
    expect(result.current.messages[1]?.rating).toBe(4)
  })

  it('stops a streaming answer and keeps the partial text', async () => {
    const environment = createTestEnvironment()
    let release: () => void = () => undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    environment.gateway.streamAnswer = async function* (_request, signal) {
      yield 'Parcial'
      await gate
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
      return buildAnswer()
    }
    const { result } = setup(environment)

    let sending: Promise<void> = Promise.resolve()
    act(() => {
      sending = result.current.send('Hola')
    })
    await waitFor(() => {
      expect(result.current.messages[1]?.content).toBe('Parcial')
    })
    act(() => {
      result.current.stop()
      release()
    })
    await act(() => sending)

    expect(result.current.messages[1]).toMatchObject({ content: 'Parcial', status: 'complete' })
    expect(result.current.error).toBeUndefined()
    expect(result.current.isStreaming).toBe(false)
  })
})
