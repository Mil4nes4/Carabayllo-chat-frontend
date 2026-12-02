import type { AnchorHTMLAttributes, MouseEvent, Ref } from 'react'

import { navigate, routeHref, type Route } from './routes'

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: Route
  ref?: Ref<HTMLAnchorElement>
}

/**
 * Enlace interno: es un `<a>` real (se puede abrir en otra pestaña) que navega sin recargar. La
 * transición sale del enlace pulsado.
 */
export function Link({ to, onClick, ...props }: LinkProps) {
  const href = routeHref(to)

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (event.defaultPrevented || event.button !== 0 || modified || props.target) return
    event.preventDefault()
    navigate(href, { origin: event.currentTarget })
  }

  return <a href={href} onClick={handleClick} {...props} />
}
