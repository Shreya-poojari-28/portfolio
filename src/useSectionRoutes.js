import { useEffect, useRef } from 'react'

// Clean addresses for the sections of this one-page site: /about, /projects… instead of #about.
//
// - Clicking a link to a section scrolls there smoothly and sets the address to /<section>.
// - Opening /<section> directly (a shared link, a refresh) scrolls there once the content is in.
//   Netlify serves index.html for these paths (see netlify.toml).
// - Back / forward move between sections.
// - Old #section links still work and are tidied up to /<section>.
// Links keep real hrefs ("/about"), so they also work without JavaScript and when opened in a new tab.

const SECTIONS = ['about', 'skills', 'ai-tools', 'tools', 'projects', 'professional-work', 'experience', 'contact']

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// "/about/" -> "about"; anything that isn't a section -> null (the top of the page)
function sectionFromPath(pathname) {
  const slug = decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '').toLowerCase()
  return SECTIONS.includes(slug) ? slug : null
}

const pathFor = (id) => (id ? `/${id}` : '/')

function scrollToSection(id, smooth) {
  // 'instant', not 'auto': 'auto' follows the page's CSS (scroll-behavior: smooth)
  const behavior = smooth && !reducedMotion() ? 'smooth' : 'instant'
  const el = id && document.getElementById(id)
  if (el) el.scrollIntoView({ behavior, block: 'start' }) // the sticky-nav offset comes from scroll-padding-top
  else window.scrollTo({ top: 0, behavior })
}

export function useSectionRoutes(ready) {
  const didInitial = useRef(false)

  // First load: go to the section in the address (or an old #hash), once the sections exist
  useEffect(() => {
    if (!ready || didInitial.current) return

    const hash = window.location.hash.slice(1)
    const id = SECTIONS.includes(hash) ? hash : sectionFromPath(window.location.pathname)
    if (hash) window.history.replaceState(null, '', pathFor(id)) // tidy "#about" to "/about"
    if (!id) {
      didInitial.current = true
      return
    }

    // We decide where the page starts, not the browser's "restore last position"
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    // Plain timers (animation frames pause in background tabs). The second pass corrects
    // for late layout changes, e.g. images or fonts arriving after the first jump.
    // Marked done only once it has run: React may run this effect twice in development,
    // cancelling the first run's timers through the cleanup.
    const timers = [
      setTimeout(() => scrollToSection(id, false), 60),
      setTimeout(() => {
        scrollToSection(id, false)
        didInitial.current = true
      }, 700),
    ]
    return () => timers.forEach(clearTimeout)
  }, [ready])

  // Clicks on section links, and back / forward
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href]')
      if (!a || a.target === '_blank' || a.origin !== window.location.origin) return

      const href = a.getAttribute('href')
      if (href === '#main') return // the skip link keeps its normal behaviour
      const fromHash = href.startsWith('#') ? href.slice(1) : null
      const id = fromHash !== null ? (SECTIONS.includes(fromHash) ? fromHash : null) : sectionFromPath(a.pathname)
      const isTop = fromHash === 'top' || (fromHash === null && a.pathname === '/')
      if (!id && !isTop) return

      e.preventDefault()
      if (window.location.pathname !== pathFor(id) || window.location.hash) {
        window.history.pushState(null, '', pathFor(id))
      }
      scrollToSection(id, true)
    }

    const onPopState = () => scrollToSection(sectionFromPath(window.location.pathname), true)

    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPopState)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])
}
