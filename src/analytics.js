// Privacy-friendly visit counting for the admin Dashboard.
//
// Sends only: "a page was viewed", whether it's this browser's first visit today, the site it
// came from (e.g. linkedin.com), the tagged link if any (?ref=resume), the browser's time zone,
// phone or computer, and which sections were viewed. No cookies, no IDs, nothing personal.
//
// It goes to /api/track on this site (netlify/edge-functions/track.js), which adds the
// approximate country, state and city Netlify works out from the network, then passes it on.
// The IP address itself is never sent on or stored. The backend only keeps daily totals.
//
// Your own visits: open the site once with ?notrack=1 and this browser stops being counted
// (?notrack=0 turns counting back on).

const TRACK_URL = '/api/track' // the edge function on this site, not the API directly
const SECTIONS = ['about', 'skills', 'ai-tools', 'tools', 'projects', 'professional-work', 'experience', 'contact']
const NOTRACK_KEY = 'portfolio:notrack'
const LAST_VISIT_KEY = 'portfolio:lastVisit'

const store = {
  get: (key) => { try { return localStorage.getItem(key) } catch { return null } },
  set: (key, value) => { try { localStorage.setItem(key, value) } catch { /* not remembered */ } },
  remove: (key) => { try { localStorage.removeItem(key) } catch { /* ignore */ } },
}

const REF_KEY = 'portfolio:ref'

// Reads the switches in the address, then removes them so visitors see a clean URL:
//   ?notrack=1 / ?notrack=0  stop / restart counting this browser
//   ?ref=resume              a tagged link (shown by name on the Dashboard, and attached to contact messages)
function readUrlSwitches() {
  const params = new URLSearchParams(window.location.search)
  let ref = null
  if (params.has('notrack')) {
    if (params.get('notrack') === '0') store.remove(NOTRACK_KEY)
    else store.set(NOTRACK_KEY, '1')
    params.delete('notrack')
  }
  if (params.has('ref')) {
    const value = (params.get('ref') || '').trim().toLowerCase()
    if (/^[a-z0-9_-]{1,30}$/.test(value)) ref = value
    params.delete('ref')
  }
  if (ref) {
    try { sessionStorage.setItem(REF_KEY, ref) } catch { /* not remembered */ }
  }
  if (window.location.search) {
    const query = params.toString()
    window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''))
  }
  return ref
}

// The tagged link this visit started from (kept for the tab's session), for the contact form
export function currentRef() {
  try { return sessionStorage.getItem(REF_KEY) || '' } catch { return '' }
}

function shouldTrack() {
  if (!import.meta.env.PROD) return false // never count local development
  if (/^(localhost|127\.|\[::1\])/.test(window.location.hostname)) return false
  if (navigator.webdriver) return false // automated browsers
  return store.get(NOTRACK_KEY) !== '1'
}

// Text body: browsers send it without a CORS preflight, and sendBeacon accepts it
function send(payload, useBeacon = false) {
  const body = JSON.stringify(payload)
  try {
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(TRACK_URL, new Blob([body], { type: 'text/plain' }))
      return
    }
    fetch(TRACK_URL, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(() => {})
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
  const ref = readUrlSwitches()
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
  // The browser's time-zone setting (e.g. "Asia/Kolkata"): the backend's fallback for the
  // country when the network location is missing
  let timeZone = ''
  try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch { /* unknown */ }

  send({ e: 'view', newToday, referrer, ref, timeZone, device: mobile ? 'mobile' : 'desktop' })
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
