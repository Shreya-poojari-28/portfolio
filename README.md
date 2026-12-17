# Portfolio

My public portfolio website, built with React and Vite.

All content (profile, skills, projects, experience) comes from my
[portfolio-admin](https://github.com/Shreya-poojari-28/portfolio-admin) backend through one
read-only endpoint, `GET /public/portfolio`, so everything is edited in the admin panel, not here.

## Run it locally

```bash
npm install
cp .env.example .env   # VITE_API_BASE_URL = the backend URL
npm run dev            # http://localhost:5173
```

`npm run build` creates the production site in `dist/`.

## Hosting (Netlify or Vercel)

- Build command: `npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://portfolio-admin-api-4pwt.onrender.com`

## Notes

- The backend sleeps on a free host, so the first visit can take up to a minute. The site shows
  the last loaded data at once (from `localStorage`) and a "waking up the server" note meanwhile.
- `src/site.js` holds fallback details, used only until the admin Profile page is filled in.
