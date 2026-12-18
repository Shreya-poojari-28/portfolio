import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { trackPageView } from './analytics'
import './styles.css'

trackPageView() // anonymous visit count for the admin Dashboard (see analytics.js)

// The build bakes the portfolio data into the page (scripts/prerender.js), so the first
// paint has real content even while the free backend is still waking up.
function readSnapshot() {
  try {
    const el = document.getElementById('portfolio-data')
    return el ? JSON.parse(el.textContent) : null
  } catch {
    return null
  }
}

// createRoot (not hydrateRoot): the saved theme and cached data can differ from the build-time
// HTML, and a fresh render is simpler than chasing hydration mismatches. The pre-rendered HTML
// is there for search engines, link previews and the first paint.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App initialData={readSnapshot()} />
  </StrictMode>
)
