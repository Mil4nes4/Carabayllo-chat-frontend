import { cx } from './cx'

export interface SkeletonProps {
  className?: string
}

/** Marcador de carga: se oculta a los lectores de pantalla, el contenedor debe anunciar la carga. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div aria-hidden="true" className={cx('rounded-control bg-sunken animate-pulse', className)} />
  )
}
