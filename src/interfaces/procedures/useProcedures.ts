import { useCallback, useEffect, useState } from 'react'

import type { Procedure } from '@/domain'
import { useServices } from '@/interfaces/services'

export type ProceduresState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly procedures: readonly Procedure[] }
  | { readonly status: 'error' }

/** Carga el catálogo del TUPA (una sola vez por sesión) y permite reintentar si falla. */
export function useProcedures(): { state: ProceduresState; retry: () => void } {
  const { browseProcedures } = useServices()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ attempt: number; state: ProceduresState }>()

  useEffect(() => {
    let active = true
    browseProcedures.all().then(
      (procedures) => {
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

  const state: ProceduresState = result?.attempt === attempt ? result.state : { status: 'loading' }
  return { state, retry }
}
