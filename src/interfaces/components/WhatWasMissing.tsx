import { useEffect, useId, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react'

import {
  MAX_FEEDBACK_COMMENT,
  RATING_REASON_LABEL,
  RATING_REASONS,
  type RatingFeedback,
  type RatingReason,
} from '@/domain'

import { charRing } from '@/interfaces/chat/answer-effects'
import { motionAllowed } from '@/interfaces/motion/environment'

import { Button } from './ui/Button'

/** Lo que tarda en desplegarse (la animación `missing-open` de r9-asistente.css). */
const OPEN_MS = 460

/** Check que se dibuja (trazo con `stroke-dashoffset`). Decorativo. */
function DrawnCheck({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false" className={className}>
      <path d="M4 9.5l3.2 3.2L14 6" pathLength={1} />
    </svg>
  )
}

export interface WhatWasMissingProps {
  sent: boolean
  onSubmit: (feedback: RatingFeedback) => Promise<void>
}

/**
 * Aparece bajo una respuesta calificada con 1 o 2 estrellas: se despliega, los motivos marcan un
 * check que se dibuja, un anillo muestra cuánto queda del comentario y, al enviar, el botón gira
 * hasta que llega el agradecimiento con su check dibujado.
 */
export function WhatWasMissing({ sent, onSubmit }: WhatWasMissingProps) {
  const [reason, setReason] = useState<RatingReason | undefined>()
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)

  // Al abrirse, el foco pasa al primer motivo (las estrellas quedan deshabilitadas al calificar).
  useEffect(() => {
    const form = formRef.current
    if (!form) return
    form.querySelector<HTMLInputElement>('input[type="radio"]')?.focus({ preventScroll: true })
    // Se lleva a la vista cuando ya terminó de desplegarse (antes aún no tiene su altura; incluso
    // con movimiento reducido, el primer cuadro del despliegue la deja en cero).
    const timer = window.setTimeout(() => {
      if (typeof form.scrollIntoView === 'function') {
        form.scrollIntoView({ block: 'nearest', behavior: motionAllowed() ? 'smooth' : 'auto' })
      }
    }, OPEN_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [])

  if (sent) {
    return (
      <p
        role="status"
        className="missing-thanks text-ink-muted mt-3 flex items-center gap-2 text-sm"
      >
        <DrawnCheck className="missing-thanks-check" />
        Gracias, lo revisaremos para mejorar el asistente.
      </p>
    )
  }

  const ring = charRing(comment.length, MAX_FEEDBACK_COMMENT)

  async function submit(event: SyntheticEvent) {
    event.preventDefault()
    if (!reason || sending) return
    setSending(true)
    setError(undefined)
    try {
      await onSubmit({ reason, comment })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo enviar. Inténtalo de nuevo.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="missing-open">
      <form
        ref={formRef}
        onSubmit={(event) => void submit(event)}
        aria-labelledby={`${id}-title`}
        className="border-line bg-surface rounded-panel mt-3 border p-4 text-sm"
      >
        <fieldset>
          <legend id={`${id}-title`} className="mb-2.5">
            <b className="font-semibold">¿Qué faltó?</b>{' '}
            <span className="text-ink-muted">Tu respuesta nos ayuda a mejorar el asistente.</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {RATING_REASONS.map((value) => (
              <label
                key={value}
                className="missing-reason border-line has-checked:bg-action has-checked:border-action has-checked:text-on-action hover:bg-sunken has-focus-visible:outline-brand inline-flex cursor-pointer items-center rounded-full border px-3 py-1 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              >
                <input
                  type="radio"
                  name={`${id}-reason`}
                  value={value}
                  checked={reason === value}
                  onChange={() => {
                    setReason(value)
                  }}
                  className="sr-only"
                />
                <DrawnCheck className="missing-reason-check" />
                {RATING_REASON_LABEL[value]}
              </label>
            ))}
          </div>
        </fieldset>

        <label htmlFor={`${id}-comment`} className="mt-3 block">
          <span className="sr-only">Comentario</span>
          <textarea
            id={`${id}-comment`}
            rows={2}
            maxLength={MAX_FEEDBACK_COMMENT}
            value={comment}
            onChange={(event) => {
              setComment(event.target.value)
            }}
            placeholder="Cuéntanos más (opcional)"
            className="border-line-strong bg-paper rounded-control focus:border-brand w-full resize-y border px-3 py-2 transition-[border-color,box-shadow] outline-none focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_22%,transparent)]"
          />
        </label>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <span className="text-ink-muted inline-flex items-center gap-2 text-xs">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              className="char-ring"
              data-warn={ring.warn || undefined}
              style={{ '--progress': ring.progress } as CSSProperties}
            >
              <circle className="char-ring-track" cx="12" cy="12" r="9" />
              <circle className="char-ring-value" cx="12" cy="12" r="9" pathLength={1} />
            </svg>
            <span aria-live="polite">{ring.notice}</span>
          </span>
          <Button type="submit" disabled={!reason || sending} aria-busy={sending || undefined}>
            {sending && <span className="send-spin" aria-hidden="true" />}
            {sending ? 'Enviando…' : 'Enviar'}
          </Button>
        </div>

        {error && (
          <p role="alert" className="text-danger mt-2">
            {error}
          </p>
        )}
      </form>
    </div>
  )
}
