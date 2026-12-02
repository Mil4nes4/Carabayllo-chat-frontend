/** Texto apto para la voz: sin marcas de Markdown ni el símbolo de soles. */
export function speakableText(markdown: string): string {
  return markdown
    .replace(/\[\^?\d+\]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>|]/g, '')
    .replace(/S\/\s?/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
