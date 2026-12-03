import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { LitParagraph } from './LitParagraph'
import { StoryChapters } from './StoryChapters'
import { topicLook } from './topic-look'
import { TopicMarquee } from './TopicMarquee'

describe('TopicMarquee', () => {
  const topics = [
    { name: 'Construcción', count: 106 },
    { name: 'Tributos', count: 14 },
  ]

  it('exposes each topic once and hides the copy that closes the loop', () => {
    const { container } = render(<TopicMarquee topics={topics} />)

    const list = screen.getByRole('list', { name: 'Temas del TUPA' })
    const links = within(list).getAllByRole('link')
    expect(links).toHaveLength(2)
    expect(links[0]).toHaveAttribute('href', '/tramites?tema=Construcci%C3%B3n')
    expect(links[0]).toHaveAccessibleName(/Construcción.*106 trámites/)

    const copy = container.querySelectorAll('ul[aria-hidden="true"]')
    expect(copy).toHaveLength(1)
    expect(copy[0]).toHaveAttribute('inert')
  })

  it('stays still without motion (no pause button needed)', () => {
    render(<TopicMarquee topics={topics} />)
    expect(screen.queryByRole('button', { name: 'Pausar temas' })).not.toBeInTheDocument()
  })

  it('moves one topic with the thin arrows, which have an accessible name', async () => {
    const scrollTo = vi.fn()
    HTMLElement.prototype.scrollTo = scrollTo
    // jsdom no calcula posiciones: cada tarjeta mide 300 px y cada copia del carril, 600.
    const offsetLeft = vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get')
    offsetLeft.mockImplementation(function (this: HTMLElement) {
      const copy = this.closest('ul')?.previousElementSibling ? 600 : 0
      if (this.tagName === 'UL') return copy
      if (this.tagName !== 'LI' || !this.parentElement) return 0
      return copy + [...this.parentElement.children].indexOf(this) * 300
    })
    const user = userEvent.setup()
    render(<TopicMarquee topics={topics} />)

    const next = screen.getByRole('button', { name: 'Tema siguiente' })
    const previous = screen.getByRole('button', { name: 'Tema anterior' })
    await user.click(next)
    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalled()
    })
    await user.click(previous)
    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalledTimes(2)
    })
    expect(scrollTo).toHaveBeenNthCalledWith(1, { left: 300, behavior: 'auto' })
    offsetLeft.mockRestore()
  })

  it('lets the topics be dragged with the mouse without opening the card it ends on', () => {
    HTMLElement.prototype.setPointerCapture = vi.fn()
    HTMLElement.prototype.hasPointerCapture = vi.fn(() => true)
    HTMLElement.prototype.releasePointerCapture = vi.fn()
    const { container } = render(<TopicMarquee topics={topics} />)
    const viewport = container.querySelector<HTMLElement>('.marquee-viewport')
    if (!viewport) throw new Error('falta el carril')
    viewport.scrollLeft = 200

    const pointer = { pointerId: 1, pointerType: 'mouse', button: 0 }
    fireEvent.pointerDown(viewport, { ...pointer, clientX: 300 })
    fireEvent.pointerMove(viewport, { ...pointer, clientX: 260 })
    expect(container.querySelector('.marquee')).toHaveAttribute('data-dragging')
    fireEvent.pointerUp(viewport, { ...pointer, clientX: 260 })

    const link = within(screen.getByRole('list', { name: 'Temas del TUPA' })).getAllByRole(
      'link',
    )[0]
    if (!link) throw new Error('falta la tarjeta')
    const opened = fireEvent.click(link)
    // El clic que cierra el arrastre se cancela: no se abre la tarjeta.
    expect(opened).toBe(false)
    expect(window.location.pathname).toBe('/')
  })
})

describe('topicLook', () => {
  it('gives every topic a dark color and falls back to «Otros»', () => {
    expect(topicLook('Tributos').color).toMatch(/^#[0-9a-f]{6}$/)
    expect(topicLook('Tema desconocido')).toEqual(topicLook('Otros'))
  })
})

describe('LitParagraph', () => {
  it('reads as one sentence for screen readers and shows every word without motion', () => {
    const { container } = render(<LitParagraph text="Los 268 trámites del TUPA" />)
    expect(screen.getByText('Los 268 trámites del TUPA')).toHaveClass('sr-only')
    expect(container.querySelectorAll('span[aria-hidden]')).toHaveLength(5)
    expect(container.querySelector('.lit-text')).toHaveAttribute('data-lit', 'all')
  })
})

describe('StoryChapters', () => {
  it('lists the three steps and marks the first chapter', () => {
    const { container } = render(<StoryChapters />)
    expect(screen.getAllByText(/^Paso \d de 3$/)).toHaveLength(3)
    expect(screen.getByRole('heading', { level: 3, name: 'Pregunta como hablas' })).toBeVisible()
    expect(container.querySelector('.story-stage')).toHaveAttribute('data-chapter', '1')
  })
})
