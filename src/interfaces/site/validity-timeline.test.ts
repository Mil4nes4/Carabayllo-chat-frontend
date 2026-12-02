import { describe, expect, it } from 'vitest'

import {
  clampStep,
  initialTimeline,
  LAST_STEP,
  sceneDescription,
  TIMELINE_STEPS,
  timelineReducer,
  timelineScene,
  type TimelineState,
} from './validity-timeline'

describe('validity timeline scene', () => {
  it('has the four moments of the real example', () => {
    expect(TIMELINE_STEPS.map((step) => step.label)).toEqual([
      '2024',
      'Abril 2026',
      'Julio 2026',
      'Cuando se confirme',
    ])
    expect(LAST_STEP).toBe(3)
  })

  it('shows only the TUPA in 2024', () => {
    const scene = timelineScene(0)
    expect(scene.docs.tupa).toEqual({ visible: true, struck: false, status: 'vigente' })
    expect(scene.docs.o530.visible).toBe(false)
    expect(scene.docs.o535.visible).toBe(false)
    expect(scene.link).toBe(false)
    expect(scene.arrow).toBe(false)
  })

  it('brings the 530 unverified in April', () => {
    const scene = timelineScene(1)
    expect(scene.docs.o530).toEqual({ visible: true, struck: false, status: 'no_verificado' })
    expect(scene.docs.o535.visible).toBe(false)
    expect(scene.link).toBe(true)
    expect(scene.arrow).toBe(false)
  })

  it('draws the pending arrow with its phrase in July', () => {
    const scene = timelineScene(2)
    expect(scene.docs.o535).toEqual({ visible: true, struck: false, status: 'no_verificado' })
    expect(scene.docs.o530.status).toBe('no_verificado')
    expect(scene.arrow).toBe(true)
    expect(scene.arrowText).toBe(true)
  })

  it('strikes the 530 as repealed and shows the 535 in force once confirmed', () => {
    const scene = timelineScene(3)
    expect(scene.docs.o530).toEqual({ visible: true, struck: true, status: 'derogada' })
    expect(scene.docs.o535.status).toBe('vigente')
    expect(scene.arrow).toBe(true)
    expect(scene.arrowText).toBe(false)
    expect(scene.progress).toBe(1)
  })

  it('advances the line further at each step', () => {
    const progress = [0, 1, 2, 3].map((step) => timelineScene(step).progress)
    expect([...progress].sort((a, b) => a - b)).toEqual(progress)
  })

  it('clamps any value to a valid step', () => {
    expect(clampStep(-2)).toBe(0)
    expect(clampStep(9)).toBe(3)
    expect(clampStep(1.6)).toBe(2)
    expect(clampStep(Number.NaN)).toBe(0)
  })

  it('describes the drawing in words', () => {
    expect(sceneDescription(0)).toBe('Línea de tiempo. TUPA 2024: vigente.')
    expect(sceneDescription(2)).toContain('Ordenanza 535: no verificada')
    expect(sceneDescription(2)).toContain('(por verificar)')
    expect(sceneDescription(3)).toContain('Ordenanza 530: derogada')
  })
})

describe('validity timeline playback', () => {
  const run = (state: TimelineState, ...types: ('tick' | 'toggle' | 'autoplay')[]) =>
    types.reduce((current, type) => timelineReducer(current, { type }), state)

  it('starts at 2024 with motion and at the final step without it', () => {
    expect(initialTimeline(true)).toEqual({ step: 0, playing: false, settled: false })
    expect(initialTimeline(false)).toEqual({ step: 3, playing: false, settled: true })
  })

  it('plays by itself once and stays on the last step', () => {
    const played = run(initialTimeline(true), 'autoplay', 'tick', 'tick', 'tick')
    expect(played).toEqual({ step: 3, playing: false, settled: true })
    expect(run(played, 'autoplay')).toEqual(played)
    expect(run(played, 'tick')).toEqual(played)
  })

  it('never autoplays without motion or after the person moved it', () => {
    expect(run(initialTimeline(false), 'autoplay').playing).toBe(false)
    const touched = timelineReducer(initialTimeline(true), { type: 'select', step: 1 })
    expect(run(touched, 'autoplay')).toEqual({ step: 1, playing: false, settled: true })
  })

  it('pauses, resumes and restarts from the end', () => {
    const paused = run(initialTimeline(true), 'toggle', 'tick', 'toggle')
    expect(paused).toEqual({ step: 1, playing: false, settled: true })
    expect(run(paused, 'tick').step).toBe(1)
    expect(run(paused, 'toggle')).toMatchObject({ step: 1, playing: true })
    expect(run(initialTimeline(false), 'toggle')).toMatchObject({ step: 0, playing: true })
  })

  it('stops playing when a step is chosen', () => {
    const playing = run(initialTimeline(true), 'autoplay')
    expect(timelineReducer(playing, { type: 'select', step: 2 })).toEqual({
      step: 2,
      playing: false,
      settled: true,
    })
  })
})
