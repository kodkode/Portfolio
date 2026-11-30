import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'

// Fonts are bundled with the site (no third-party font requests).
import '@fontsource/archivo/400.css'
import '@fontsource/archivo/600.css'
import '@fontsource/archivo-black/400.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/ibm-plex-mono/400.css'

import './index.css'
import App from './App.jsx'
import Support from './Support.jsx'
import Privacy from './Privacy.jsx'
import NotFound from './NotFound.jsx'

// Tiny path switch — a handful of pages, not enough to justify a router.
// Each route also gets its own HTML file at build time (scripts/pages.mjs).
const path = window.location.pathname.replace(/\/+$/, '').replace(/\.html$/, '')
const ROUTES = { '': App, '/index': App, '/support': Support, '/privacy': Privacy }
const Page = ROUTES[path] ?? NotFound

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
    <Analytics />
  </StrictMode>,
)
