import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { createContainer } from '@/container'
import { App } from '@/interfaces/App'
import '@/interfaces/styles/index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root not found')

createRoot(root).render(
  <StrictMode>
    <App services={createContainer()} />
  </StrictMode>,
)
