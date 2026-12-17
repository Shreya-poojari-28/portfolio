const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

// The backend sleeps on a free host, so a cold start can take ~50s.
// 70s leaves room for that without hanging forever.
const TIMEOUT_MS = 70_000

export async function fetchPortfolio() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${BASE_URL}/public/portfolio`, { signal: controller.signal })
    if (!res.ok) throw new Error(`Request failed (${res.status})`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}
