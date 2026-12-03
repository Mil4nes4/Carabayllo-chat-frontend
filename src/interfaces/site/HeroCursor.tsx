import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, type RefObject } from 'react'

import { useMediaQuery } from '@/interfaces/hooks/useMediaQuery'
import { prefersReducedMotion } from '@/interfaces/motion/environment'
import { navigate } from '@/interfaces/routing/routes'

/** Controles reales dentro de la portada: sobre ellos vuelve el cursor normal y hacen lo suyo. */
const CONTROLS = 'a, button, input, select, textarea, [role="button"]'
/** Suavizado del seguimiento: fracción del camino que se recorre en cada cuadro. */
const FOLLOW = 0.22

function isControl(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest(CONTROLS) !== null &&
    !target.closest('.story-arrow')
  )
}

/**
 * Cursor de la portada con puntero fino: el botón ámbar con la flecha sigue al mouse y un clic en
 * cualquier parte de la portada lleva a la pantalla inicial del asistente. Es decorativo: el
 * enlace ámbar real sigue en la página y se alcanza con el teclado. Sobre los controles (fotos,
 * pausa) vuelve el cursor normal; al salir de la portada o de la ventana se oculta. Se mueve solo
 * con `transform` en cada cuadro; con movimiento reducido va pegado al puntero, sin suavizado.
 */
export function HeroCursor({ area }: { area: RefObject<HTMLElement | null> }) {
  const cursor = useRef<HTMLSpanElement>(null)
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)')

  useEffect(() => {
    const section = area.current
    const dot = cursor.current
    if (!fine || !section || !dot) return
    const reduced = prefersReducedMotion()
    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0
    let frame = 0
    let shown = false
    section.toggleAttribute('data-hero-cursor', true)

    function place() {
      if (dot) dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
    function tick() {
      frame = 0
      x += (targetX - x) * FOLLOW
      y += (targetY - y) * FOLLOW
      if (Math.abs(targetX - x) < 0.3 && Math.abs(targetY - y) < 0.3) {
        x = targetX
        y = targetY
      } else {
        frame = requestAnimationFrame(tick)
      }
      place()
    }
    function show(value: boolean) {
      if (value === shown) return
      shown = value
      dot?.toggleAttribute('data-shown', value)
      section?.toggleAttribute('data-cursor-on', value)
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') {
        show(false)
        return
      }
      targetX = event.clientX
      targetY = event.clientY
      const control = isControl(event.target)
      if (!shown && !control) {
        // Aparece donde está el puntero, sin viajar desde la última posición.
        x = targetX
        y = targetY
        place()
      }
      show(!control)
      if (reduced) {
        x = targetX
        y = targetY
        place()
      } else {
        frame ||= requestAnimationFrame(tick)
      }
    }
    function hide() {
      show(false)
    }
    function go(event: MouseEvent) {
      const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      if (event.defaultPrevented || event.button !== 0 || modified) return
      if (event.target instanceof Element && event.target.closest(CONTROLS)) return
      navigate({ name: 'chat', start: true }, { origin: dot })
    }
    function checkScroll() {
      if (!shown || !section) return
      const r = section.getBoundingClientRect()
      if (targetY < r.top || targetY > r.bottom) show(false)
    }

    section.addEventListener('pointermove', move)
    section.addEventListener('pointerleave', hide)
    section.addEventListener('click', go)
    window.addEventListener('blur', hide)
    window.addEventListener('scroll', checkScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', hide)
      section.removeEventListener('click', go)
      window.removeEventListener('blur', hide)
      window.removeEventListener('scroll', checkScroll)
      section.removeAttribute('data-hero-cursor')
      section.removeAttribute('data-cursor-on')
    }
  }, [fine, area])

  return (
    <span ref={cursor} className="hero-cursor" aria-hidden="true">
      <span className="hero-cursor-dot">
        <ArrowRight size={30} strokeWidth={2} />
      </span>
    </span>
  )
}
