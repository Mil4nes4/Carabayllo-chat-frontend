import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { citationThread, type Box, type Thread } from '@/interfaces/chat/citation-thread'

const CITE_SELECTOR = '[role="log"] button[data-citation]'

function intersect(a: Box, b: Box): Box {
  return {
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  }
}

function viewport(): Box {
  return { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
}

/**
 * Fuente de una cita: la de la columna de fuentes si está mostrando esa misma respuesta; si no
 * (móvil, columna cerrada u otra respuesta en la columna), el recuadro bajo la respuesta. Devuelve
 * también el área donde puede verse (el panel con scroll que la contiene).
 */
function findSource(cite: HTMLElement): { box: HTMLElement; clip: Box } | undefined {
  const citation = cite.dataset.citation
  const article = cite.closest<HTMLElement>('[data-message-key]')
  if (citation === undefined || !article) return undefined
  if (!/^\d+$/.test(citation)) return undefined
  const selector = `[data-cites~="${citation}"]`
  const column = document.querySelector<HTMLElement>('.sources-column')
  const sameAnswer = column?.dataset.messageKey === article.dataset.messageKey
  const inColumn = sameAnswer ? column?.querySelector<HTMLElement>(selector) : undefined
  if (column && inColumn) {
    return { box: inColumn, clip: intersect(column.getBoundingClientRect(), viewport()) }
  }
  const box = article.querySelector<HTMLElement>(selector)
  const log = article.closest<HTMLElement>('[role="log"]')
  if (!box || !log) return undefined
  return { box, clip: intersect(log.getBoundingClientRect(), viewport()) }
}

interface Drawn {
  readonly id: number
  readonly thread: Thread
}

/**
 * Al pasar el cursor o el foco por una cita [n], resalta su fuente y dibuja un hilo hasta ella
 * (en una capa fija sobre la página, así cruza de la conversación a la columna de fuentes). Si la
 * fuente no se ve, solo se resalta. Al desplazar o cambiar el tamaño, el hilo se quita.
 */
export function CitationThread() {
  const [drawn, setDrawn] = useState<Drawn | undefined>()

  useEffect(() => {
    let lit: HTMLElement | undefined
    let active: HTMLElement | undefined
    let count = 0

    function clear() {
      if (lit) delete lit.dataset.thread
      if (active) delete active.dataset.threadOn
      lit = undefined
      active = undefined
      setDrawn(undefined)
    }

    function show(cite: HTMLElement) {
      clear()
      active = cite
      cite.dataset.threadOn = 'true'
      const found = findSource(cite)
      if (!found) return
      lit = found.box
      lit.dataset.thread = 'true'
      const thread = citationThread(
        cite.getBoundingClientRect(),
        found.box.getBoundingClientRect(),
        found.clip,
      )
      if (thread) {
        count += 1
        setDrawn({ id: count, thread })
      }
    }

    function citeOf(event: Event): HTMLElement | undefined {
      return event.target instanceof Element
        ? (event.target.closest<HTMLElement>(CITE_SELECTOR) ?? undefined)
        : undefined
    }

    function enter(event: Event) {
      const cite = citeOf(event)
      if (cite && cite !== active) show(cite)
    }

    function leave(event: Event) {
      const cite = citeOf(event)
      if (!cite) return
      const next = (event as PointerEvent | FocusEvent).relatedTarget
      if (next instanceof Node && cite.contains(next)) return
      if (cite === active) clear()
    }

    function dropThread() {
      setDrawn(undefined)
    }

    document.addEventListener('pointerover', enter)
    document.addEventListener('pointerout', leave)
    document.addEventListener('focusin', enter)
    document.addEventListener('focusout', leave)
    window.addEventListener('scroll', dropThread, { capture: true, passive: true })
    window.addEventListener('resize', dropThread)
    return () => {
      clear()
      document.removeEventListener('pointerover', enter)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('focusin', enter)
      document.removeEventListener('focusout', leave)
      window.removeEventListener('scroll', dropThread, { capture: true })
      window.removeEventListener('resize', dropThread)
    }
  }, [])

  if (!drawn) return null
  const { thread } = drawn
  // En el body: así ninguna transformación del panel (telón) desplaza la capa fija.
  return createPortal(
    <svg className="citation-thread" aria-hidden="true" focusable="false">
      <path key={drawn.id} d={thread.d} pathLength={1} />
      <circle key={`p${String(drawn.id)}`} cx={thread.end.x} cy={thread.end.y} r={3} />
    </svg>,
    document.body,
  )
}
