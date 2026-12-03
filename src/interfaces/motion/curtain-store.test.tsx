import { describe, expect, it, vi } from 'vitest'

import { playCurtain, registerCurtain, type CurtainOptions } from './curtain-store'

describe('playCurtain', () => {
  it('hands the change and its options to the mounted curtain', () => {
    const play = vi.fn<(options: CurtainOptions, update: () => void) => void>()
    const unregister = registerCurtain({ play, finish: vi.fn() })
    const update = vi.fn()
    const onRetire = vi.fn()

    playCurtain({ rise: true, title: 'Asistente', text: '', onRetire }, update)

    expect(play).toHaveBeenCalledOnce()
    expect(play.mock.calls[0]?.[0].onRetire).toBe(onRetire)
    expect(play.mock.calls[0]?.[1]).toBe(update)
    unregister()
  })

  it('makes the change right away when no curtain is mounted', () => {
    const update = vi.fn()

    playCurtain({ rise: true, title: '', text: '' }, update)

    expect(update).toHaveBeenCalledOnce()
  })
})
