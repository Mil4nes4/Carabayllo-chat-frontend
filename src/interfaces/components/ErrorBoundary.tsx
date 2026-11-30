import { Component, type ErrorInfo, type ReactNode } from 'react'

import { Button } from './ui/Button'

export function FatalError() {
  return (
    <div
      role="alert"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <h1 className="font-serif text-2xl font-semibold">No se pudo cargar el asistente</h1>
      <p className="text-ink-muted max-w-md">
        Ocurrió un problema inesperado. Recarga la página; si continúa, inténtalo más tarde.
      </p>
      <Button
        onClick={() => {
          window.location.reload()
        }}
      >
        Recargar la página
      </Button>
    </div>
  )
}

interface State {
  failed: boolean
}

/** Evita que un error de renderizado deje la pantalla en blanco. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Error de renderizado', error, info.componentStack)
  }

  override render(): ReactNode {
    return this.state.failed ? <FatalError /> : this.props.children
  }
}
