import { normalizeText } from '@/application/browse-procedures'

/** Trozo de un texto: coincide o no con lo buscado. */
export interface TextPart {
  readonly text: string
  readonly match: boolean
}

/**
 * Texto sin tildes y en minúsculas, con la posición original de cada carácter (para poder
 * marcar en el texto real lo que coincide en el texto plegado). El último índice es el largo.
 */
function fold(text: string): { folded: string; origin: number[] } {
  let folded = ''
  const origin: number[] = []
  for (let i = 0; i < text.length; i++) {
    const piece = (text[i] ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es')
    for (const char of piece) {
      folded += char
      origin.push(i)
    }
  }
  origin.push(text.length)
  return { folded, origin }
}

/**
 * Parte `text` en trozos según lo que coincide con las palabras de `query`, sin importar tildes
 * ni mayúsculas (como el buscador del catálogo). Marca todas las coincidencias de cada palabra;
 * las que se tocan o se pisan se unen en un solo trozo.
 */
export function highlightParts(text: string, query: string): TextPart[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean)
  if (words.length === 0 || text === '') return text === '' ? [] : [{ text, match: false }]

  const { folded, origin } = fold(text)
  const ranges: [number, number][] = []
  for (const word of words) {
    let from = folded.indexOf(word)
    while (from !== -1) {
      ranges.push([origin[from] ?? 0, origin[from + word.length] ?? text.length])
      from = folded.indexOf(word, from + word.length)
    }
  }
  if (ranges.length === 0) return [{ text, match: false }]

  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const range of ranges) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1])
    else merged.push([range[0], range[1]])
  }

  const parts: TextPart[] = []
  let cursor = 0
  for (const [start, end] of merged) {
    if (start > cursor) parts.push({ text: text.slice(cursor, start), match: false })
    parts.push({ text: text.slice(start, end), match: true })
    cursor = end
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false })
  return parts
}
