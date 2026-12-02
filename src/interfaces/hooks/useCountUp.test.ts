import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { COUNT_UP_MS, countUpValue, useCountUp } from './useCountUp'

describe('countUpValue', () => {
  it('starts at 0, eases out and stops at the target', () => {
    expect(countUpValue(268, 0)).toBe(0)
    expect(countUpValue(268, COUNT_UP_MS / 2)).toBe(Math.round(268 * (1 - 0.5 ** 4)))
    expect(countUpValue(268, COUNT_UP_MS)).toBe(268)
    expect(countUpValue(268, COUNT_UP_MS * 3)).toBe(268)
  })
})

describe('useCountUp', () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'animate')
    vi.unstubAllGlobals()
  })

  it('shows the final number when the browser cannot animate', () => {
    const { result } = renderHook(() => useCountUp(268, true))
    expect(result.current).toBe(268)
  })

  it('shows the final number with reduced motion', () => {
    Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: vi.fn() })
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
    const { result } = renderHook(() => useCountUp(268, true))
    expect(result.current).toBe(268)
  })

  it('counts up from 0 once it may start', () => {
    Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: vi.fn() })
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }))
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: FrameRequestCallback) => frames.push(callback)),
    )
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    const start = performance.now()

    const { result, rerender } = renderHook(({ run }) => useCountUp(268, run), {
      initialProps: { run: false },
    })
    expect(result.current).toBe(0)
    expect(frames).toHaveLength(0)

    rerender({ run: true })
    expect(result.current).toBe(0)
    act(() => {
      frames.shift()?.(start + COUNT_UP_MS / 2)
    })
    expect(result.current).toBeGreaterThan(0)
    expect(result.current).toBeLessThan(268)
    act(() => {
      frames.shift()?.(start + COUNT_UP_MS * 2)
    })
    expect(result.current).toBe(268)
    expect(frames).toHaveLength(0)
  })
})
