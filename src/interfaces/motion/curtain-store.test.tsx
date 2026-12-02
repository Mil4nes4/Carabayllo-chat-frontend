import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  playCurtain,
  registerCurtain,
  useCurtainCovering,
  type CurtainOptions,
} from './curtain-store'

describe('useCurtainCovering', () => {
  it('is true from the moment a curtain plays until it starts retiring', () => {
    let retire: (() => void) | undefined
    const unregister = registerCurtain({
      play: (options: CurtainOptions, update: () => void) => {
        update()
        retire = options.onRetire
      },
      finish: vi.fn(),
    })
    const onRetire = vi.fn()
    const { result } = renderHook(() => useCurtainCovering())
    expect(result.current).toBe(false)

    act(() => {
      playCurtain({ rise: true, title: 'Asistente', text: '', onRetire }, vi.fn())
    })
    expect(result.current).toBe(true)

    act(() => {
      retire?.()
    })
    expect(result.current).toBe(false)
    expect(onRetire).toHaveBeenCalledOnce()
    unregister()
  })

  it('stays false when no curtain is mounted', () => {
    const update = vi.fn()
    const { result } = renderHook(() => useCurtainCovering())

    playCurtain({ rise: true, title: '', text: '' }, update)

    expect(update).toHaveBeenCalledOnce()
    expect(result.current).toBe(false)
  })
})
