import { useCallback, useEffect, useState } from 'react'

import type { Procedure } from '@/domain'
import { useServices } from '@/interfaces/services'

export type ProceduresState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly procedures: readonly Procedure[] }
  | { readonly status: 'error' }

// Catálogo ya cargado por cada servicio: al volver a una pantalla se pinta en el acto (sin el
// esqueleto de carga), así la transición captura la pantalla completa.
const loaded = new WeakMap<object, readonly Procedure[]>()

/** Carga el catálogo del TUPA (una sola vez por sesión) y permite reintentar si falla. */
export function useProcedures(): { state: ProceduresState; retry: () => void } {
  const { browseProcedures } = useServices()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ attempt: number; state: ProceduresState }>()

  useEffect(() => {
    let active = true
    browseProcedures.all().then(
      (procedures) => {
        loaded.set(browseProcedures, procedures)
        if (active) setResult({ attempt, state: { status: 'ready', procedures } })
      },
      () => {
        if (active) setResult({ attempt, state: { status: 'error' } })
      },
    )
    return () => {
      active = false
    }
  }, [browseProcedures, attempt])

  const retry = useCallback(() => {
    setAttempt((n) => n + 1)
  }, [])

  const cached = loaded.get(browseProcedures)
  const state: ProceduresState =
    result?.attempt === attempt
      ? result.state
      : cached
        ? { status: 'ready', procedures: cached }
        : { status: 'loading' }
  return { state, retry }
}
