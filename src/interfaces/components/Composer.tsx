import { ArrowUp, Square } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react'

import { MAX_QUESTION_LENGTH } from '@/domain'

import { cx } from './ui/cx'

const COUNTER_THRESHOLD = 200

export interface ComposerProps {
  isStreaming: boolean
  /** Bloquea el envío, por ejemplo mientras se carga una conversación. */
  disabled?: boolean
  onSend: (question: string) => void
  onStop: () => void
}

export function Composer({ isStreaming, disabled = false, onSend, onStop }: ComposerProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const remaining = MAX_QUESTION_LENGTH - value.length
  const canSend = value.trim() !== '' && !isStreaming && !disabled

  function submit() {
    if (!canSend) return
    onSend(value)
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = ''
  }

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault()
    submit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter envía; Shift+Enter agrega un salto de línea.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  function grow(element: HTMLTextAreaElement) {
    element.style.height = 'auto'
    element.style.height = `${String(Math.min(element.scrollHeight, 200))}px`
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-line bg-paper shrink-0 border-t px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div
        className={cx(
          'rounded-panel border-line-strong bg-surface shadow-raised mx-auto flex w-full max-w-3xl items-end gap-2 border p-2',
          'focus-within:border-brand',
        )}
      >
        <label htmlFor="question" className="sr-only">
          Escribe tu consulta
        </label>
        <textarea
          ref={textareaRef}
          id="question"
          rows={1}
          value={value}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Escribe tu consulta"
          aria-describedby="composer-hint"
          disabled={disabled}
          onChange={(event) => {
            setValue(event.target.value)
            grow(event.target)
          }}
          onKeyDown={handleKeyDown}
          className="placeholder:text-ink-muted max-h-48 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-base outline-none"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Detener respuesta"
            title="Detener respuesta"
            className="rounded-control border-line-strong text-ink hover:bg-sunken inline-flex size-10 shrink-0 items-center justify-center border transition-colors"
          >
            <Square size={16} strokeWidth={0} fill="currentColor" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Enviar consulta"
            title="Enviar consulta"
            className="rounded-control bg-brand text-on-brand hover:bg-brand-hover inline-flex size-10 shrink-0 items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUp size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
      <p id="composer-hint" className="text-ink-muted mx-auto mt-2 max-w-3xl text-center text-xs">
        {remaining <= COUNTER_THRESHOLD
          ? `${String(remaining)} caracteres restantes`
          : 'Enter para enviar, Shift + Enter para una nueva línea.'}
      </p>
    </form>
  )
}
