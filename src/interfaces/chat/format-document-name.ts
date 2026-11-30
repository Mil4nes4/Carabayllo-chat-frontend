/** Nombre legible del documento: sin extensión y con espacios en lugar de guiones bajos. */
export function formatDocumentName(document: string): string {
  return document
    .replace(/\.pdf$/i, '')
    .replace(/_+/g, ' ')
    .trim()
}
