// Privacy-friendly visit counting for the admin Dashboard.
//
// Sends only: "a page was viewed", whether it's this browser's first visit today, the site it
// came from (e.g. linkedin.com), phone or computer, and which sections were scrolled into view.
// No cookies, no IDs, nothing personal. The backend only keeps daily totals.
//
// Your own visits: open the site once with ?notrack=1 and this browser stops being counted
// (?notrack=0 turns counting back on).

const API = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const SECTIONS = ['about', 'skills', 'ai-tools', 'projects', 'experience', 'contact']
const NOTRACK_KEY = 'portfolio:notrack'
const LAST_VISIT_KEY = 'portfolio:lastVisit'

const store = {
  get: (key) => { try { return localStorage.getItem(key) } catch { return null } },
  set: (key, value) => { try { localStorage.setItem(key, value) } catch { /* not remembered */ } },
  remove: (key) => { try { localStorage.removeItem(key) } catch { /* ignore */ } },
}

// ?notrack=1 / ?notrack=0 flips the switch, then is removed from the address bar
function readNoTrackSwitch() {
  const params = new URLSearchParams(window.location.search)
  if (!params.has('notrack')) return
  if (params.get('notrack') === '0') store.remove(NOTRACK_KEY)
  else store.set(NOTRACK_KEY, '1')
  params.delete('notrack')
  const query = params.toString()
  window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''))
}

function shouldTrack() {
  if (!import.meta.env.PROD || !API) return false // never count local development
  if (/^(localhost|127\.|\[::1\])/.test(window.location.hostname)) return false
  if (navigator.webdriver) return false // automated browsers
  return store.get(NOTRACK_KEY) !== '1'
}

// Text body: browsers send it without a CORS preflight, and sendBeacon accepts it
function send(payload, useBeacon = false) {
  const body = JSON.stringify(payload)
  try {
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(`${API}/track`, new Blob([body], { type: 'text/plain' }))
      return
    }
    fetch(`${API}/track`, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(() => {})
  } catch {
    /* counting must never break the site */
  }
}

const localDay = () => {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

let enabled = false

// Once per page load: count the view
export function trackPageView() {
  readNoTrackSwitch()
  enabled = shouldTrack()
  if (!enabled) return

  const today = localDay()
  const newToday = store.get(LAST_VISIT_KEY) !== today
  store.set(LAST_VISIT_KEY, today)

  let referrer = ''
  try {
    const ref = document.referrer && new URL(document.referrer)
    if (ref && ref.host !== window.location.host) referrer = ref.hostname
  } catch { /* no referrer */ }

  const mobile = window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768
  send({ e: 'view', newToday, referrer, device: mobile ? 'mobile' : 'desktop' })
}

// After the sections are on the page: note which ones get seen, and report them when the
// visitor leaves or switches tab (one small request, not one per scroll)
export function trackSections() {
  if (!enabled || !('IntersectionObserver' in window)) return () => {}

  const seen = new Set()
  const reported = new Set()
  const timers = new Map()
  // A section counts as viewed once it fills the middle of the screen for a second:
  // tall sections count too, and sections that only fly past while scrolling don't.
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const id = e.target.id
        if (e.isIntersecting) {
          if (!seen.has(id) && !timers.has(id)) timers.set(id, setTimeout(() => seen.add(id), 1000))
        } else {
          clearTimeout(timers.get(id))
          timers.delete(id)
        }
      }),
    { rootMargin: '-45% 0px -45% 0px' } // a thin band across the middle of the screen
  )
  SECTIONS.forEach((id) => {
    const el = document.getElementById(id)
    if (el) io.observe(el)
  })

  const flush = () => {
    const fresh = [...seen].filter((id) => !reported.has(id))
    if (fresh.length === 0) return
    fresh.forEach((id) => reported.add(id))
    send({ e: 'sections', sections: fresh }, true)
  }
  const onHide = () => document.visibilityState === 'hidden' && flush()
  document.addEventListener('visibilitychange', onHide)
  window.addEventListener('pagehide', flush)

  return () => {
    io.disconnect()
    timers.forEach(clearTimeout)
    document.removeEventListener('visibilitychange', onHide)
    window.removeEventListener('pagehide', flush)
  }
}
