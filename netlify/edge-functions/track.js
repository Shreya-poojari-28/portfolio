// POST /api/track: the portfolio's visit counter (see src/analytics.js) sends here, on the
// same site. Netlify already knows roughly where each request comes from, so this adds the
// country, state and city and passes the visit on to the admin API.
//
// The visitor's IP address never leaves Netlify: the API only gets the place names, plus a
// one-way hash it uses to stop one visitor flooding the counter. That hash changes every day.

// Edge functions can't read netlify.toml's [build.environment], so the public API address is
// written here too. TRACK_API_URL in the Netlify UI overrides it.
const DEFAULT_API = 'https://portfolio-admin-api-4pwt.onrender.com'
const MAX_BODY = 2048 // bytes; the real events are a few hundred

const env = (name) => {
    try {
        return globalThis.Netlify?.env.get(name) || ''
    } catch {
        return ''
    }
}

// sha256(ip + day + salt) -> 24 hex characters. Not reversible to an IP without the salt,
// and it can't link a visitor across days. TRACK_SALT (Netlify UI, any random text) makes it stronger.
const visitorKey = async (ip, siteId) => {
    const day = new Date().toISOString().slice(0, 10)
    const data = new TextEncoder().encode(`${ip}|${day}|${siteId}|${env('TRACK_SALT')}`)
    const hash = await crypto.subtle.digest('SHA-256', data)
    return [...new Uint8Array(hash)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Only the place names; never the IP, coordinates or postcode
const placeFrom = (geo) => ({
    country: geo?.country?.code || '',
    region: geo?.subdivision?.name || '',
    city: geo?.city || '',
})

export default async (request, context) => {
    if (request.method !== 'POST') return new Response(null, { status: 405 })

    try {
        const text = await request.text()
        if (text.length > MAX_BODY) return new Response(null, { status: 413 })

        let event
        try {
            event = JSON.parse(text)
        } catch {
            return new Response(null, { status: 204 }) // not ours: ignore quietly, like the API does
        }
        if (!event || typeof event !== 'object' || Array.isArray(event)) return new Response(null, { status: 204 })

        // Page views get a place; section reports don't need one
        if (event.e === 'view') event.geo = placeFrom(context.geo)

        const api = (env('TRACK_API_URL') || DEFAULT_API).replace(/\/$/, '')
        await fetch(`${api}/track`, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain',
                'User-Agent': request.headers.get('user-agent') || '', // the API skips bots by this
                'X-Visitor-Key': await visitorKey(context.ip || '', context.site?.id || ''),
            },
            body: JSON.stringify(event),
        })
    } catch (error) {
        console.error('Could not forward a visit:', error?.message) // counting must never break the site
    }
    return new Response(null, { status: 204 })
}

export const config = { path: '/api/track' }
