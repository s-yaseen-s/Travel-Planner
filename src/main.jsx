import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { TripProvider } from './context/TripProvider.jsx'
import { worker } from './mocks/browser'

async function startApplication() {
  if (import.meta.env.DEV) {
    await worker.start({ onUnhandledRequest: 'bypass' })
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <TripProvider>
        <App />
      </TripProvider>
    </StrictMode>,
  )
}

startApplication()
