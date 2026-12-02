import { describe, expect, it } from 'vitest'

import type { Route } from '@/interfaces/routing/routes'

import {
  chooseTransition,
  clipAnimation,
  coveringRadius,
  screenLayer,
  transitionDirection,
  wedgeSide,
  type TransitionRequest,
} from './screen-transition'

const home: Route = { name: 'home' }
const catalog: Route = { name: 'catalog' }
const offices: Route = { name: 'offices' }
const procedure: Route = { name: 'procedure', code: 'PA1' }
const chat: Route = { name: 'chat' }

function request(from: Route, to: Route, extra: Partial<TransitionRequest> = {}) {
  return chooseTransition({
    from,
    to,
    reducedMotion: false,
    canAnimate: true,
    viewTransitions: true,
    ...extra,
  })
}

describe('transitionDirection', () => {
  it('goes forward into deeper screens and back out of them', () => {
    expect(transitionDirection(home, catalog)).toBe('forward')
    expect(transitionDirection(catalog, procedure)).toBe('forward')
    expect(transitionDirection(procedure, catalog)).toBe('back')
    expect(transitionDirection(catalog, home)).toBe('back')
    expect(transitionDirection(catalog, offices)).toBe('lateral')
  })

  it('enters the wedge from the side that follows the menu order', () => {
    expect(wedgeSide(catalog, offices)).toBe(1)
    expect(wedgeSide(offices, catalog)).toBe(-1)
  })

  it('separates the assistant from the public site', () => {
    expect(screenLayer(chat)).toBe('assistant')
    expect(screenLayer(catalog)).toBe('site')
  })
})

describe('chooseTransition', () => {
  it('changes directly when reduced motion is requested', () => {
    expect(request(home, catalog, { reducedMotion: true })).toEqual({ kind: 'none' })
    expect(request(home, chat, { reducedMotion: true })).toEqual({ kind: 'none' })
    expect(request(catalog, catalog, { reducedMotion: true, list: true })).toEqual({
      kind: 'none',
    })
  })

  it('changes directly when the browser cannot animate', () => {
    expect(request(home, catalog, { canAnimate: false })).toEqual({ kind: 'none' })
  })

  it('raises the brand curtain towards the assistant and lowers it towards the site', () => {
    expect(request(home, chat)).toEqual({ kind: 'curtain', rise: true })
    expect(request(chat, catalog)).toEqual({ kind: 'curtain', rise: false })
  })

  it('opens a circle going forward and closes it going back', () => {
    expect(request(home, catalog)).toEqual({ kind: 'clip', clip: 'iris', side: 1 })
    expect(request(procedure, catalog)).toEqual({ kind: 'clip', clip: 'iris-close', side: -1 })
  })

  it('grows from the card or row that was pressed', () => {
    expect(request(home, catalog, { expandFrom: 'expand' })).toMatchObject({ clip: 'expand' })
    expect(request(catalog, procedure, { expandFrom: 'dossier' })).toMatchObject({
      clip: 'dossier',
    })
    // Al volver no crece: se cierra (o se pliega en su origen si está a la vista).
    expect(request(procedure, catalog, { expandFrom: 'dossier' })).toMatchObject({
      clip: 'iris-close',
    })
  })

  it('uses a wedge between sections of the same level', () => {
    expect(request(catalog, offices)).toEqual({ kind: 'clip', clip: 'wedge', side: 1 })
  })

  it('moves the rows of a list only with the View Transitions API', () => {
    expect(request(catalog, catalog, { list: true })).toEqual({ kind: 'list' })
    expect(request(catalog, catalog, { list: true, viewTransitions: false })).toEqual({
      kind: 'none',
    })
  })

  it('falls back to a CSS circle without the View Transitions API', () => {
    expect(request(home, catalog, { viewTransitions: false })).toEqual({ kind: 'fallback' })
    // El telón no depende de la API: solo de que el navegador sepa animar.
    expect(request(home, chat, { viewTransitions: false })).toEqual({
      kind: 'curtain',
      rise: true,
    })
  })
})

describe('clipAnimation', () => {
  const size = { width: 1000, height: 800 }

  it('opens the circle from the clicked point until it covers the window', () => {
    const point = { x: 100, y: 100 }
    const spec = clipAnimation('iris', { ...size, point })
    expect(coveringRadius(point, 1000, 800)).toBeCloseTo(Math.hypot(900, 700))
    expect(spec.next[0]).toEqual({ clipPath: 'circle(0px at 100.0px 100.0px)' })
    expect(spec.next[1]?.clipPath).toBe(
      `circle(${Math.hypot(900, 700).toFixed(1)}px at 100.0px 100.0px)`,
    )
    expect(spec.previousOnTop).toBe(false)
  })

  it('grows the new screen from the rectangle of the card', () => {
    const rect = { top: 200, right: 400, bottom: 300, left: 100 }
    const spec = clipAnimation('expand', { ...size, rect })
    expect(spec.next[0]?.clipPath).toBe('inset(200.0px 600.0px 500.0px 100.0px round 14px)')
    expect(spec.next.at(-1)?.clipPath).toBe('inset(0px 0px 0px 0px round 0px)')
  })

  it('folds the old screen into its origin, above the new one', () => {
    const rect = { top: 200, right: 400, bottom: 300, left: 100 }
    const spec = clipAnimation('fold', { ...size, rect })
    expect(spec.previousOnTop).toBe(true)
    expect(spec.previous.at(-1)).toMatchObject({ opacity: 0 })
  })

  it('falls back to a circle when there is no origin rectangle', () => {
    expect(clipAnimation('dossier', size).next[0]?.clipPath).toMatch(/^circle/)
    expect(clipAnimation('fold', size).previousOnTop).toBe(true)
  })
})
