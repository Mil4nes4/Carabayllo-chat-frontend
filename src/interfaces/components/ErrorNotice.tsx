import { TriangleAlert, X } from 'lucide-react'

import type { ChatError } from '@/domain'

import { Button } from './ui/Button'
import { IconButton } from './ui/IconButton'

export interface ErrorNoticeProps {
  error: ChatError
  /** Solo se ofrece reintentar cuando hay una consulta pendiente de repetir. */
  onRetry: (() => void) | undefined
  onDismiss: () => void
}

const RETRYABLE = new Set(['network', 'service_unavailable', 'rate_limited', 'unexpected'])

function waitMessage(seconds: number | undefined): string {
  if (seconds === undefined) return ' Espera un momento e inténtalo de nuevo.'
  return ` Espera ${String(seconds)} ${seconds === 1 ? 'segundo' : 'segundos'} e inténtalo de nuevo.`
}

export function ErrorNotice({ error, onRetry, onDismiss }: ErrorNoticeProps) {
  const canRetry = onRetry !== undefined && RETRYABLE.has(error.code)
  const wait = error.code === 'rate_limited' ? waitMessage(error.retryAfterSeconds) : ''

  return (
    <div
      role="alert"
      className="border-danger/40 bg-danger-soft rounded-panel text-ink mx-auto flex w-full max-w-3xl items-start gap-3 border p-3"
    >
      <TriangleAlert
        size={20}
        strokeWidth={1.5}
        aria-hidden="true"
        className="text-danger mt-0.5 shrink-0"
      />
      <p className="flex-1 text-sm">
        {error.message}
        {wait}
      </p>
      {canRetry && (
        <Button variant="secondary" onClick={onRetry} className="h-8 shrink-0 px-3">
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
  )
}
