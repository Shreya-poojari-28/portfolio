// Runs after `vite build` (see the "build" script in package.json).
//
// A single-page app ships an empty <div id="root">, so search engines and link previews
// (LinkedIn, WhatsApp, X, Slack…) see almost nothing. This script:
//   1. fetches the live data from the admin API,
//   2. renders the whole page to HTML and puts it in dist/index.html,
//   3. writes the title, description, Open Graph / Twitter tags and JSON-LD from that data,
//   4. embeds the data so the browser can show it at once while the free backend wakes up,
//   5. writes robots.txt and (when VITE_SITE_URL is set) sitemap.xml.
//
// If the API can't be reached, the build still succeeds with the plain app.
// The snapshot is from build time: the live site still fetches fresh data in the browser,
// and a rebuild (e.g. a Netlify build hook) refreshes what search engines see.

import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'
import { loadEnv } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const serverDir = resolve(root, 'dist-server')

const env = { ...loadEnv('production', root, 'VITE_'), ...process.env }
const API = (env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const SITE = (env.VITE_SITE_URL || '').replace(/\/$/, '')

const FETCH_TIMEOUT_MS = 90_000 // the free backend can take ~50s to wake up
const MAX_DESCRIPTION = 158 // roughly what Google shows

// ---------- helpers ----------
const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// JSON inside <script>: stop "</script>" or "<!--" in the data from ending the tag early
const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

const clip = (text, max) => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
}

const listToText = (items) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

async function fetchPortfolio() {
  if (!API) throw new Error('VITE_API_BASE_URL is not set')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(`${API}/public/portfolio`, { signal: controller.signal })
    if (!res.ok) throw new Error(`API answered ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

// ---------- what search engines and previews read ----------
function buildSeo(data) {
  const p = data.profile || {}
  const name = p.name || 'Portfolio'
  const skills = data.skills || []
  const projects = data.projects || []
  const workProjects = data.workProjects || []
  const experiences = data.experiences || []
  const current = experiences.find((e) => !e.endDate)
  // No role set on the Profile page yet? The current job's title is the next best thing
  const role = p.role || current?.role || ''

  const title = role ? `${name} · ${role}` : `${name} · Portfolio`

  // Use the intro when there is one; otherwise describe the page from the data itself
  const topSkills = [...skills].sort((a, b) => b.level - a.level).slice(0, 4).map((s) => s.name)
  const sentences = [
    `${name}${role ? `, ${role}` : ''}${current ? ` at ${current.company}` : ''}${p.location || current?.location ? ` in ${p.location || current.location}` : ''}.`,
    workProjects.length ? `Built ${listToText(workProjects.slice(0, 2).map((x) => x.name))} at work.` : '',
    projects.length ? `${projects.length} project${projects.length > 1 ? 's' : ''} including ${listToText(projects.slice(0, 2).map((x) => x.name))}.` : '',
    topSkills.length ? `Skills: ${listToText(topSkills)}.` : '',
  ].filter(Boolean)
  // Add whole sentences while they fit, rather than cutting one off in the middle
  const generated = sentences.reduce(
    (text, s) => (!text ? s : `${text} ${s}`.length <= MAX_DESCRIPTION ? `${text} ${s}` : text),
    ''
  )
  const description = clip(p.intro || generated, MAX_DESCRIPTION)

  // A face works best for a person's page; otherwise the first project screenshot
  const image = p.photo || projects.find((x) => x.screenshots?.length)?.screenshots[0] || ''
  const imageAlt = p.photo ? `Photo of ${name}` : projects[0] ? `${projects[0].name} screenshot` : name

  const sameAs = [p.github, p.linkedin].filter(Boolean)
  const url = SITE ? `${SITE}/` : undefined

  const person = {
    '@type': 'Person',
    '@id': url ? `${url}#person` : '#person',
    name,
    ...(url && { url }),
    ...(role && { jobTitle: role }),
    ...(description && { description }),
    ...(image && p.photo && { image }),
    ...(p.email && { email: `mailto:${p.email}` }),
    ...(p.location && { homeLocation: { '@type': 'Place', name: p.location } }),
    ...(sameAs.length && { sameAs }),
    // Skills, AI tools and tools all count as things the person knows
    ...((skills.length || data.aiTools?.length || data.tools?.length) && {
      knowsAbout: [...skills.map((s) => s.name), ...(data.aiTools || []).map((t) => t.name), ...(data.tools || []).map((t) => t.name)],
    }),
    ...(current && {
      worksFor: { '@type': 'Organization', name: current.company, ...(current.companyUrl && { url: current.companyUrl }) },
    }),
  }

  // Work projects: what they are and where they were built (the code is private, so no source link)
  const workList = workProjects.length && {
    '@type': 'ItemList',
    name: `Professional work by ${name}`,
    itemListElement: workProjects.map((x, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        name: x.name,
        ...(x.description && { description: x.description }),
        ...(x.liveUrl && { url: x.liveUrl }),
        ...(x.screenshots?.[0] && { image: x.screenshots[0] }),
        ...(x.technologies?.length && { keywords: x.technologies.join(', ') }),
        ...(x.completedOn && { dateCreated: x.completedOn }),
        ...(x.company && { sourceOrganization: { '@type': 'Organization', name: x.company } }),
        contributor: { '@id': person['@id'] },
      },
    })),
  }

  const projectList = projects.length && {
    '@type': 'ItemList',
    name: `Projects by ${name}`,
    itemListElement: projects.map((x, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        name: x.name,
        ...(x.description && { description: x.description }),
        ...(x.liveUrl && { url: x.liveUrl }),
        ...(x.githubUrl && { sameAs: x.githubUrl }),
        ...(x.screenshots?.[0] && { image: x.screenshots[0] }),
        ...(x.technologies?.length && { keywords: x.technologies.join(', ') }),
        ...(x.completedOn && { dateCreated: x.completedOn }),
        creator: { '@id': person['@id'] },
      },
    })),
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'ProfilePage', name: title, description, ...(url && { url }), mainEntity: { '@id': person['@id'] }, dateModified: new Date().toISOString() },
      person,
      ...(projectList ? [projectList] : []),
      ...(workList ? [workList] : []),
    ],
  }

  const meta = (attr, key, content) => (content ? `<meta ${attr}="${key}" content="${escapeHtml(content)}" />` : '')
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    meta('name', 'description', description),
    meta('name', 'author', name),
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1'),
    url && `<link rel="canonical" href="${escapeHtml(url)}" />`,
    meta('property', 'og:type', 'profile'),
    meta('property', 'og:site_name', name),
    meta('property', 'og:locale', 'en_US'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', image),
    meta('property', 'og:image:alt', image && imageAlt),
    meta('property', 'profile:first_name', name.split(' ')[0]),
    meta('property', 'profile:last_name', name.split(' ').slice(1).join(' ')),
    meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', image && imageAlt),
    `<script type="application/ld+json">${safeJson(jsonLd)}</script>`,
  ].filter(Boolean)

  return { tags: tags.join('\n    '), title, description }
}

// ---------- main ----------
async function main() {
  const indexPath = resolve(dist, 'index.html')
  let html = await readFile(indexPath, 'utf8')

  // robots.txt is useful with or without the data
  const robots = ['User-agent: *', 'Allow: /', SITE && `Sitemap: ${SITE}/sitemap.xml`].filter(Boolean).join('\n') + '\n'
  await writeFile(resolve(dist, 'robots.txt'), robots)

  if (SITE) {
    const today = new Date().toISOString().slice(0, 10)
    await writeFile(
      resolve(dist, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${escapeHtml(SITE)}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`
    )
  } else {
    console.warn('[prerender] VITE_SITE_URL is not set: no canonical link, og:url or sitemap.xml.')
  }

  let data
  try {
    console.log('[prerender] Fetching portfolio data (the backend may take up to a minute to wake up)…')
    data = await fetchPortfolio()
  } catch (error) {
    console.warn(`[prerender] Skipped: could not load data (${error.message}). The site still works; it just isn't pre-rendered.`)
    return
  }

  const { render } = await import(pathToFileURL(resolve(serverDir, 'entry-server.js')).href)
  const appHtml = render(data)
  const seo = buildSeo(data)

  html = html
    .replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, seo.tags)
    .replace('<!--app-->', appHtml)
    .replace('</body>', `  <script id="portfolio-data" type="application/json">${safeJson(data)}</script>\n  </body>`)

  await writeFile(indexPath, html)
  console.log(`[prerender] Done: "${seo.title}" (${data.skills?.length ?? 0} skills, ${data.projects?.length ?? 0} projects, ${data.experiences?.length ?? 0} experiences).`)
}

try {
  await main()
} finally {
  await rm(serverDir, { recursive: true, force: true }) // only needed during the build
}
