# Portfolio

My public portfolio website, built with React and Vite.

**Live:** https://shreya-poojari.netlify.app (Netlify deploys every push to `main`)

All content (profile, skills, projects, experience) comes from my
[portfolio-admin](https://github.com/Shreya-poojari-28/portfolio-admin) backend through one
read-only endpoint, `GET /public/portfolio`, so everything is edited in the admin panel, not here.

## Run it locally

```bash
npm install
cp .env.example .env   # VITE_API_BASE_URL = the backend URL
npm run dev            # http://localhost:5173
```

`npm run build` creates the production site in `dist/`. It also pre-renders the page for SEO
(`scripts/prerender.js`): it fetches the live data and writes into `dist/index.html`:

- the full page HTML, so search engines and link previews see real content without JavaScript
- the title, meta description, canonical link, Open Graph and Twitter tags
- JSON-LD structured data (`ProfilePage`, `Person` with skills, links and employer, and the projects)
- the data itself, so the first paint has content while the free backend wakes up

It also writes `robots.txt`, plus `sitemap.xml` when `VITE_SITE_URL` is set. If the API can't be
reached, the build still succeeds, just without pre-rendering. `npm run build:spa` skips it.

## Hosting (Netlify or Vercel)

- Build command: `npm run build`
- Publish directory: `dist`
- Environment variables:
  - `VITE_API_BASE_URL=https://portfolio-admin-api-4pwt.onrender.com`
  - `VITE_SITE_URL=` the site's address, e.g. `https://your-name.netlify.app`

The pre-rendered HTML is a snapshot from build time; visitors always get fresh data from the
API. To refresh what search engines see after editing in the admin, trigger a rebuild, e.g. with a
Netlify build hook.

After the first deploy, add the site in [Google Search Console](https://search.google.com/search-console)
and submit `sitemap.xml`.

## Notes

- The backend sleeps on a free host, so the first visit can take up to a minute. The site shows
  the last loaded data at once (from `localStorage`) and a "waking up the server" note meanwhile.
- `src/site.js` holds fallback details, used only until the admin Profile page is filled in.
