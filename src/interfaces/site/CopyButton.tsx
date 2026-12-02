import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cx } from '@/interfaces/components/ui/cx'

/**
 * Botón «Copiar» con aviso «Copiado» (visible y anunciado a los lectores de pantalla). Si el
 * navegador no deja usar el portapapeles, no cambia nada.
 */
export function CopyButton({
  value,
  label,
  className,
}: {
  value: string
  label: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => {
      setCopied(false)
    }, 2200)
    return () => {
      window.clearTimeout(timer)
    }
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      // Sin permiso para el portapapeles: el dato sigue a la vista para copiarlo a mano.
    }
  }

  return (
    <>
      <button
        type="button"
        className={cx('copy-button', className)}
        data-copied={copied || undefined}
        aria-label={`Copiar ${label.toLowerCase()}`}
        onClick={() => {
          void copy()
        }}
      >
        {copied ? (
          <Check size={15} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <Copy size={15} strokeWidth={1.8} aria-hidden="true" />
        )}
        <span aria-hidden="true">{copied ? 'Copiado' : 'Copiar'}</span>
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? `${label} copiado` : ''}
      </span>
    </>
  )
}
