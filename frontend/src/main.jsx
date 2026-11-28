import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Fonts are bundled locally so the app works with no network access.
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/inter'

import './styles/tokens.css'
import './styles/global.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
