import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

import { createContainer } from '@/container'
import { App } from '@/interfaces/App'
import { ErrorBoundary, FatalError } from '@/interfaces/components/ErrorBoundary'
import '@/interfaces/styles/index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root not found')

function createContent(): ReactNode {
  try {
    return (
      <ErrorBoundary>
        <App services={createContainer()} />
      </ErrorBoundary>
    )
  } catch (error) {
    console.error('Error al iniciar la aplicación', error)
    return <FatalError />
  }
}

createRoot(root).render(<StrictMode>{createContent()}</StrictMode>)
