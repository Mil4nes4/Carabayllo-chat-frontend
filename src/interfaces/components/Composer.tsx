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
      className="shrink-0 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div
        className={cx(
          'border-line-strong bg-surface shadow-raised mx-auto flex w-full max-w-3xl items-end gap-2 rounded-[1.75rem] border py-2 pr-2 pl-5',
          'focus-within:border-brand transition-colors duration-150',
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
          className="placeholder:text-ink-muted max-h-48 min-h-11 flex-1 resize-none bg-transparent py-2 text-base outline-none"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Detener respuesta"
            title="Detener respuesta"
            className="bg-action text-on-action hover:bg-action-hover inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150"
          >
            <Square size={14} strokeWidth={0} fill="currentColor" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Enviar consulta"
            title="Enviar consulta"
            className="bg-action text-on-action hover:bg-action-hover disabled:bg-sunken disabled:text-ink-muted inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 disabled:cursor-not-allowed"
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
