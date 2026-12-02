import { TriangleAlert, X } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'

import type { ChatError } from '@/domain'
import { countdown, DEFAULT_RETRY_SECONDS } from '@/interfaces/chat/answer-effects'

import { Button } from './ui/Button'
import { IconButton } from './ui/IconButton'

export interface ErrorNoticeProps {
  error: ChatError
  /** Solo se ofrece reintentar cuando hay una consulta pendiente de repetir. */
  onRetry: (() => void) | undefined
  onDismiss: () => void
}

const RETRYABLE = new Set(['network', 'service_unavailable', 'rate_limited', 'unexpected'])

function waitMessage(seconds: number): string {
  return ` Espera ${String(seconds)} ${seconds === 1 ? 'segundo' : 'segundos'} e inténtalo de nuevo.`
}

/**
 * Cuenta regresiva del límite de consultas: los segundos que pide el backend (`Retry-After`) o, si
 * no los manda, los del prototipo. Avanza una vez por segundo.
 */
function useCountdown(seconds: number | undefined, error: ChatError) {
  const [state, setState] = useState({ error, elapsed: 0 })
  // Un error nuevo (aunque pida la misma espera) reinicia la cuenta.
  if (state.error !== error) setState({ error, elapsed: 0 })
  useEffect(() => {
    if (seconds === undefined) return
    const start = performance.now()
    const timer = window.setInterval(() => {
      const ms = performance.now() - start
      setState((current) => ({ ...current, elapsed: ms }))
      if (ms >= seconds * 1000) window.clearInterval(timer)
    }, 1000)
    return () => {
      window.clearInterval(timer)
    }
  }, [seconds, error])
  return seconds === undefined
    ? undefined
    : countdown(seconds, state.error === error ? state.elapsed : 0)
}

/**
 * Aviso de error del asistente: entra deslizándose y el triángulo se sacude una vez. Si es por el
 * límite de consultas, un anillo descuenta la espera y «Reintentar» se habilita al terminar.
 */
export function ErrorNotice({ error, onRetry, onDismiss }: ErrorNoticeProps) {
  const limited = error.code === 'rate_limited'
  const wait = limited ? (error.retryAfterSeconds ?? DEFAULT_RETRY_SECONDS) : undefined
  const clock = useCountdown(wait, error)
  const waiting = clock !== undefined && !clock.done
  const canRetry = onRetry !== undefined && RETRYABLE.has(error.code)

  return (
    <div
      role="alert"
      className="chat-error border-danger/40 bg-danger-soft rounded-panel text-ink mx-auto flex w-full max-w-3xl flex-wrap items-start gap-3 border p-3"
    >
      <TriangleAlert
        size={20}
        strokeWidth={1.5}
        aria-hidden="true"
        className="chat-error-icon text-danger mt-0.5 shrink-0"
      />
      <p className="min-w-0 flex-1 basis-52 text-sm">
        {error.message}
        {wait !== undefined &&
          (clock?.done ? ' Ya puedes volver a intentarlo.' : waitMessage(wait))}
      </p>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        {clock && waiting && (
          <span
            className="wait-ring"
            aria-hidden="true"
            style={{ '--wait': `${String(wait)}s`, '--progress': clock.progress } as CSSProperties}
          >
            <svg viewBox="0 0 24 24" focusable="false">
              <circle className="wait-ring-track" cx="12" cy="12" r="9" />
              <circle className="wait-ring-value" cx="12" cy="12" r="9" pathLength={1} />
            </svg>
            <b>{clock.remaining}</b>
          </span>
        )}
        {canRetry && (
          <Button
            variant="secondary"
            onClick={onRetry}
            disabled={waiting}
            className="h-8 shrink-0 px-3"
          >
            Reintentar
          </Button>
        )}
        <IconButton
          label="Cerrar aviso"
          icon={<X size={16} strokeWidth={1.5} />}
          onClick={onDismiss}
          className="size-8 shrink-0"
        />
      </div>
    </div>
  )
}
