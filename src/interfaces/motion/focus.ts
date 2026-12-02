/**
 * Lleva el foco al título de la pantalla si quedó en el cuerpo de la página o en un elemento que
 * ya no está. Devuelve `true` si lo movió.
 */
export function focusScreenTitle(doc: Document = document): boolean {
  const active = doc.activeElement
  if (active && active !== doc.body && active.isConnected) return false
  const title = doc.querySelector<HTMLElement>('h1')
  if (!title) return false
  if (!title.hasAttribute('tabindex')) title.tabIndex = -1
  title.focus({ preventScroll: true })
  return true
}
