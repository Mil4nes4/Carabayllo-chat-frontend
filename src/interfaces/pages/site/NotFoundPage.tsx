import { SignpostArt } from '@/interfaces/illustrations/StateArt'
import { Link } from '@/interfaces/routing/Link'
import { SiteLayout } from '@/interfaces/site/SiteLayout'

export function NotFoundContent({
  title = 'Esta página no existe',
  message = 'Puede que el enlace esté incompleto o que la página se haya movido.',
}: {
  title?: string
  message?: string
}) {
  return (
    <div className="mx-auto max-w-md px-5 py-20 text-center">
      <SignpostArt className="mx-auto h-auto w-56" />
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-ink-muted mt-2">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to={{ name: 'home' }}
          className="bg-action text-on-action hover:bg-action-hover rounded-control inline-flex h-10 items-center px-4 text-sm font-medium"
        >
          Ir al inicio
        </Link>
        <Link
          to={{ name: 'chat' }}
          className="border-line-strong bg-surface hover:bg-sunken rounded-control inline-flex h-10 items-center border px-4 text-sm font-medium"
        >
          Preguntar al asistente
        </Link>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <SiteLayout>
      <NotFoundContent />
    </SiteLayout>
  )
}
