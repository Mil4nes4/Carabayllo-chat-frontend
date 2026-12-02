/**
 * Bloquea el scroll de la página mientras hay un diálogo abierto, sin salto de diseño: el
 * espacio que deja la barra de desplazamiento se compensa con relleno a la derecha. Devuelve la
 * función que deja todo como estaba.
 */
export function lockScroll(): () => void {
  const root = document.documentElement
  const gap = window.innerWidth - root.clientWidth
  const previous = { overflow: root.style.overflow, paddingRight: root.style.paddingRight }
  root.style.overflow = 'hidden'
  if (gap > 0) root.style.paddingRight = `${String(gap)}px`
  return () => {
    root.style.overflow = previous.overflow
    root.style.paddingRight = previous.paddingRight
  }
}
