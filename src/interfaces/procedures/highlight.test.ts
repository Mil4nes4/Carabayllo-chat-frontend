import { describe, expect, it } from 'vitest'

import { highlightParts } from './highlight'

const marked = (text: string, query: string) =>
  highlightParts(text, query)
    .map((part) => (part.match ? `[${part.text}]` : part.text))
    .join('')

describe('highlightParts', () => {
  it('ignora las tildes en lo buscado y en el texto, y conserva el texto original', () => {
    expect(marked('Visación de planos', 'visacion')).toBe('[Visación] de planos')
    expect(marked('Licencia de edificación', 'EDIFICACIÓN')).toBe('Licencia de [edificación]')
  })

  it('ignora las mayúsculas', () => {
    expect(marked('MATRIMONIO civil', 'matrimonio')).toBe('[MATRIMONIO] civil')
  })

  it('marca varias coincidencias y varias palabras, y une las que se pisan', () => {
    expect(marked('Licencia y otra licencia', 'licencia')).toBe('[Licencia] y otra [licencia]')
    expect(marked('Licencia para bodegas', 'bodegas licencia')).toBe('[Licencia] para [bodegas]')
    expect(marked('Anuncio', 'anun nuncio')).toBe('[Anuncio]')
  })

  it('devuelve el texto sin marcar si nada coincide o si no se busca nada', () => {
    expect(highlightParts('Matrimonio civil', 'pesca')).toEqual([
      { text: 'Matrimonio civil', match: false },
    ])
    expect(highlightParts('Matrimonio civil', '   ')).toEqual([
      { text: 'Matrimonio civil', match: false },
    ])
    expect(highlightParts('', 'algo')).toEqual([])
  })

  it('respeta las tildes escritas como carácter aparte (NFD)', () => {
    const decomposed = 'José y María'
    expect(marked(decomposed, 'jose')).toBe('[José] y María')
  })
})
