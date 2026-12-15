# Jayesh Yadav — Portfolio

Personal developer portfolio for Jayesh Yadav — Creative Developer, Web Developer & AI Video Creator.

Built with React 19, TypeScript, Vite 6, Tailwind CSS v4, Motion, and GSAP.

## Local Development

```bash
npm install
npm run dev
```

## Build & Verification

```bash
npm run lint
npm run build
npm run preview
```

## Deployment

Pure static frontend (`dist/` output). Includes:
- `vercel.json` for Vercel SPA rewrites, security headers, and MP4 streaming headers.
- `public/_redirects` and `public/_headers` for Netlify / Cloudflare Pages.
- Optional `VITE_SITE_URL` (or automatic `VERCEL_PROJECT_PRODUCTION_URL` on Vercel) to stamp canonical URLs into `index.html`, `robots.txt`, and `sitemap.xml` at build time.
