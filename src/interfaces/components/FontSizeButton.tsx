import { useFontScale } from '@/interfaces/hooks/useFontScale'

/** Alterna el tamaño de letra (100 %, 112 %, 125 %). */
export function FontSizeButton() {
  const { scale, cycle } = useFontScale()
  const percent = Math.round(scale * 100)
  const label = `Tamaño de letra: ${String(percent)} %. Cambiar`

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={label}
      title={label}
      className="text-ink-muted hover:bg-sunken hover:text-ink inline-flex size-[max(44px,2.5rem)] items-baseline justify-center gap-px rounded-full pt-3 transition-colors"
    >
      <span aria-hidden="true" className="text-xs">
        A
      </span>
      <span aria-hidden="true" className="text-base font-semibold">
        A
      </span>
    </button>
  )
}
