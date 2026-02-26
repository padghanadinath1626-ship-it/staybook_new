import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// Register axios interceptor to attach JWT token to requests
import './services/api'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
