# SPAARK — Independent Creative & Motion Studio

Official portfolio website for **SPAARK** (Pune, Maharashtra), specializing in video editing, motion graphics, content design, and creative shoot production.

## Development

```bash
npm install
npm run dev
```

## Production Build & Static Prerendering

```bash
npm run build
```

`npm run build` compiles TypeScript, bundles with Vite, and runs `scripts/prerender.mjs` to emit static HTML pages (for `/`, `/services/*`, `/work/*`, `/faq`, and `/404`) alongside `sitemap.xml`.

## Hosting

Pre-configured for Vercel (`vercel.json`) and static/Netlify hosts (`public/_redirects`, `public/robots.txt`, `dist/sitemap.xml`, `dist/404.html`).

- **Build command:** `npm run build`
- **Output directory:** `dist`
