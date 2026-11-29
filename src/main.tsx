import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { startSync } from './cloud/sync'

// pages manage their own scroll (each page change starts at the top); don't restore stale positions
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

startSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
