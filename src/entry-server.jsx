import { renderToString } from 'react-dom/server'
import App from './App'

// Used only at build time by scripts/prerender.js: turns the API data into static HTML
// that search engines and link previews can read without running JavaScript.
export function render(data) {
  return renderToString(<App initialData={data} />)
}
