import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPortfolio } from './api'
import { site } from './site'

const CACHE_KEY = 'portfolio:data:v1'
const SLOW_AFTER_MS = 4000

// localStorage can throw (private mode, blocked storage), so every access is guarded
function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    /* storage full or blocked: the site still works, just without the instant cache */
  }
}

// Non-empty fields from the admin-managed profile override the local defaults in site.js
export function mergeProfile(remote) {
  const merged = { ...site }
  if (remote && typeof remote === 'object') {
    for (const [key, value] of Object.entries(remote)) {
      if (typeof value === 'string' ? value.trim() : value != null) merged[key] = value
    }
  }
  return merged
}

// Footer settings from admin → Footer. Booleans fall back to "on" so an older API still gets the full footer.
export const DEFAULT_FOOTER = {
  tagline: '',
  links: [],
  copyright: '© {year} {name}. All rights reserved.',
  note: 'Built with React, Node.js & MongoDB',
  showSkillsTicker: true,
  showNavigation: true,
  showBackToTop: true,
}

export function mergeFooter(remote) {
  if (!remote || typeof remote !== 'object') return { ...DEFAULT_FOOTER }
  return {
    ...DEFAULT_FOOTER,
    ...remote,
    links: Array.isArray(remote.links) ? remote.links.filter((l) => l?.label && l?.url) : [],
  }
}

function normalise(raw) {
  return {
    skills: Array.isArray(raw?.skills) ? raw.skills : [],
    projects: Array.isArray(raw?.projects) ? raw.projects : [],
    workProjects: Array.isArray(raw?.workProjects) ? raw.workProjects : [],
    experiences: Array.isArray(raw?.experiences) ? raw.experiences : [],
    aiTools: Array.isArray(raw?.aiTools) ? raw.aiTools : [],
    tools: Array.isArray(raw?.tools) ? raw.tools : [],
    profile: mergeProfile(raw?.profile),
    footer: mergeFooter(raw?.footer),
  }
}

/**
 * Loads the portfolio data. Shows cached data at once, then refreshes in the background.
 * `initial` is the snapshot baked into the HTML at build time (see scripts/prerender.js),
 * used when this browser has no cache yet, so the page never starts empty.
 * status: 'loading' | 'ready' | 'error'
 */
export function usePortfolio(initial = null) {
  const cached = useRef(readCache() || initial)
  const [data, setData] = useState(() => (cached.current ? normalise(cached.current) : null))
  const [status, setStatus] = useState(cached.current ? 'ready' : 'loading')
  const [slow, setSlow] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const slowTimer = setTimeout(() => !cancelled && setSlow(true), SLOW_AFTER_MS)

    fetchPortfolio()
      .then((raw) => {
        if (cancelled) return
        writeCache(raw)
        setData(normalise(raw))
        setStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        // Keep showing cached data if we have it; only show the error screen when there's nothing
        setStatus((s) => (s === 'ready' ? 'ready' : 'error'))
      })
      .finally(() => {
        clearTimeout(slowTimer)
        if (!cancelled) setSlow(false)
      })

    return () => {
      cancelled = true
      clearTimeout(slowTimer)
    }
  }, [attempt])

  const retry = useCallback(() => {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }, [])

  return { data, status, slow, retry }
}
