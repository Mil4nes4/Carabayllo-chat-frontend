import { Check } from 'lucide-react'
import { useId, useState, type SyntheticEvent } from 'react'

import {
  MAX_FEEDBACK_COMMENT,
  RATING_REASON_LABEL,
  RATING_REASONS,
  type RatingFeedback,
  type RatingReason,
} from '@/domain'

import { Button } from './ui/Button'

export interface WhatWasMissingProps {
  sent: boolean
  onSubmit: (feedback: RatingFeedback) => Promise<void>
}

/** Aparece bajo una respuesta calificada con 1 o 2 estrellas. */
export function WhatWasMissing({ sent, onSubmit }: WhatWasMissingProps) {
  const [reason, setReason] = useState<RatingReason | undefined>()
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const id = useId()

  if (sent) {
    return (
      <p role="status" className="text-ink-muted mt-3 flex items-center gap-2 text-sm">
        <Check size={16} strokeWidth={1.75} aria-hidden="true" className="text-brand" />
        Gracias, lo revisaremos para mejorar el asistente.
      </p>
    )
  }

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
    <form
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
              className="border-line has-checked:bg-action has-checked:border-action has-checked:text-on-action hover:bg-sunken has-focus-visible:outline-brand cursor-pointer rounded-full border px-3 py-1 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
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
          className="border-line bg-paper rounded-control focus:border-brand w-full resize-y border px-3 py-2 outline-none"
        />
      </label>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <span className="text-ink-muted text-xs" aria-live="polite">
          {comment.length > MAX_FEEDBACK_COMMENT - 100 &&
            `${String(MAX_FEEDBACK_COMMENT - comment.length)} caracteres disponibles`}
        </span>
        <Button type="submit" disabled={!reason || sending}>
          {sending ? 'Enviando…' : 'Enviar'}
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-danger mt-2">
          {error}
        </p>
      )}
    </form>
  )
}
