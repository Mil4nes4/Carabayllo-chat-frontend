import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Route } from '@/interfaces/routing/routes'

import { changeList, changeScreen, changeTheme } from './change-screen'
import { registerCurtain, shouldPlayIntro, type CurtainController } from './curtain-store'

/*
 * jsdom no tiene `document.startViewTransition` ni la Web Animations API: aquí se simulan para
 * comprobar cuándo se usan y cuándo el cambio es directo.
 */

const home: Route = { name: 'home' }
const catalog: Route = { name: 'catalog' }
const chat: Route = { name: 'chat' }

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: reduce && query.includes('reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

let startViewTransition: ReturnType<typeof vi.fn>

beforeEach(() => {
  startViewTransition = vi.fn((update: () => void) => {
    update()
    return {
      ready: Promise.resolve(),
      finished: Promise.resolve(),
      updateCallbackDone: Promise.resolve(),
      skipTransition: vi.fn(),
    }
  })
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value: startViewTransition,
  })
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    value: vi.fn(() => ({ cancel: vi.fn(), finished: Promise.resolve() })),
  })
})

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition')
  Reflect.deleteProperty(Element.prototype, 'animate')
  vi.unstubAllGlobals()
})

function change(from: Route, to: Route) {
  return { from, to, fromHref: '/a', toHref: '/b' }
}

describe('changeScreen', () => {
  it('runs the change inside a view transition when motion is allowed', () => {
    mockReducedMotion(false)
    const commit = vi.fn()
    changeScreen(change(home, catalog), commit)
    expect(startViewTransition).toHaveBeenCalledTimes(1)
    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('changes directly, without clipping, when reduced motion is requested', () => {
    mockReducedMotion(true)
    const commit = vi.fn()
    changeScreen(change(home, catalog), commit)
    expect(startViewTransition).not.toHaveBeenCalled()
    expect(commit).toHaveBeenCalledTimes(1)
    expect(document.documentElement.classList.contains('vt-screen')).toBe(false)
  })

  it('skips the curtain with reduced motion', () => {
    mockReducedMotion(true)
    const play = vi.fn()
    const unregister = registerCurtain({ play, finish: vi.fn() })
    const commit = vi.fn()
    changeScreen(change(home, chat), commit)
    expect(play).not.toHaveBeenCalled()
    expect(commit).toHaveBeenCalledTimes(1)
    unregister()
  })

  it('plays the curtain between the site and the assistant, with the question as its text', () => {
    mockReducedMotion(false)
    const play = vi.fn<CurtainController['play']>((_options, update) => {
      update()
    })
    const unregister = registerCurtain({ play, finish: vi.fn() })
    const commit = vi.fn()
    changeScreen({ ...change(home, chat), quote: '¿Cuánto cuesta?' }, commit)
    expect(play).toHaveBeenCalledWith(
      expect.objectContaining({ rise: true, text: '«¿Cuánto cuesta?»' }),
      expect.any(Function),
    )
    expect(startViewTransition).not.toHaveBeenCalled()
    expect(commit).toHaveBeenCalledTimes(1)
    unregister()
  })

  it('changes directly when no curtain is mounted', () => {
    mockReducedMotion(false)
    const commit = vi.fn()
    changeScreen(change(chat, home), commit)
    expect(commit).toHaveBeenCalledTimes(1)
  })
})

describe('changeList and changeTheme', () => {
  it('animate only when motion is allowed', () => {
    mockReducedMotion(true)
    const update = vi.fn()
    changeList(update)
    changeTheme(update, null)
    expect(update).toHaveBeenCalledTimes(2)
    expect(startViewTransition).not.toHaveBeenCalled()
  })

  it('open the new theme inside a view transition', () => {
    mockReducedMotion(false)
    const apply = vi.fn()
    changeTheme(apply, document.body)
    expect(startViewTransition).toHaveBeenCalledWith(apply)
    expect(apply).toHaveBeenCalledTimes(1)
  })
})

describe('shouldPlayIntro', () => {
  it('can be skipped with ?sinintro and never plays with reduced motion', () => {
    mockReducedMotion(false)
    expect(shouldPlayIntro('')).toBe(true)
    expect(shouldPlayIntro('?sinintro')).toBe(false)
    mockReducedMotion(true)
    expect(shouldPlayIntro('')).toBe(false)
  })
})
