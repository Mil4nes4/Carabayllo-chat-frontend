import { cx } from './cx'

/** Isotipo provisional y neutro (burbuja de conversación); se reemplazará cuando exista el logo oficial. */
export function Isotype({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={cx('shrink-0', className)}
    >
      <defs>
        <linearGradient id="isotype-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-glow)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#isotype-fill)" />
      <path
        d="M18 20a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H30l-9 8v-8h-1a2 2 0 0 1-2-2V20z"
        fill="var(--on-brand)"
      />
      <circle cx="26" cy="27" r="2.4" fill="var(--brand)" />
      <circle cx="32" cy="27" r="2.4" fill="var(--brand)" />
      <circle cx="38" cy="27" r="2.4" fill="var(--brand)" />
    </svg>
  )
}
