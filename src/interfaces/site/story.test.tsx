import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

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
