import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { BackToTop } from './BackToTop'

describe('BackToTop', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('scrolls to the top and moves the focus to the main content', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    render(
      <>
        <main id="contenido" tabIndex={-1}>
          Contenido
        </main>
        <BackToTop />
      </>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Volver arriba' }))
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))
    expect(screen.getByRole('main')).toHaveFocus()
  })
})
