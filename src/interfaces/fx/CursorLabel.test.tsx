import { fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CursorLabel } from '@/interfaces/fx/CursorLabel'
import { FINE_POINTER } from '@/interfaces/fx/pointer'

function withFinePointer() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === FINE_POINTER,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('CursorLabel', () => {
  it('muestra el texto de la acción con su ícono y sin flecha', () => {
    withFinePointer()
    const { container } = render(
      <>
        <CursorLabel />
        <button type="button" data-cursor="Clic para ver en grande" data-cursor-icon="zoom">
          Foto
        </button>
        <a href="/x" data-cursor="Clic para seguir">
          Otro
        </a>
      </>,
    )
    const label = container.querySelector<HTMLElement>('.cursor-label')
    expect(label).not.toBeNull()
    expect(label?.textContent).not.toContain('→')

    fireEvent.pointerOver(container.querySelector('button') as Element, { pointerType: 'mouse' })
    expect(label).toHaveClass('is-visible')
    expect(label).toHaveTextContent('Clic para ver en grande')
    expect(label).toHaveAttribute('data-icon', 'zoom')

    // Sin ícono indicado, uno neutro.
    fireEvent.pointerOver(container.querySelector('a') as Element, { pointerType: 'mouse' })
    expect(label).toHaveAttribute('data-icon', 'click')
  })
})
