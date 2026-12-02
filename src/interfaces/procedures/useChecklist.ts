import { useCallback, useState } from 'react'

import { checklistProgress } from './detail-effects'

const KEY_PREFIX = 'carabayllo-chat:checklist:'

function read(code: string, size: number): boolean[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY_PREFIX + code) ?? '[]')
    const saved = Array.isArray(raw) ? raw : []
    return Array.from({ length: size }, (_, i) => saved[i] === true)
  } catch {
    return Array.from({ length: size }, () => false)
  }
}

/** Requisitos marcados de un trámite. Se guardan solo en este dispositivo. */
export function useChecklist(code: string, size: number) {
  const [state, setState] = useState(() => ({ code, checked: read(code, size) }))
  const checked = state.code === code ? state.checked : read(code, size)

  const toggle = useCallback(
    (index: number) => {
      const next = checked.map((value, i) => (i === index ? !value : value))
      setState({ code, checked: next })
      try {
        window.localStorage.setItem(KEY_PREFIX + code, JSON.stringify(next))
      } catch {
        // Sin almacenamiento: la lista vale solo mientras la página esté abierta.
      }
    },
    [checked, code],
  )

  return { checked, toggle, ...checklistProgress(checked) }
}
