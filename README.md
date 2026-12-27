# SPAARK — Creative & Motion Studio Website

Production portfolio and SEO/GEO/AEO-ready agency website for **SPAARK** (Pune, Maharashtra), specializing in video editing, 2D motion graphics, content design, and creative shoot production.

## Folder Structure

```text
Spaark Portfolio/
├── public/                 # Static assets (fonts, 3D icons, images, portfolio .mp4 reels, _redirects, robots.txt, sitemap.xml)
├── scripts/
│   └── prerender.mjs       # Build-time SSG prerendering + sitemap.xml + robots.txt generator
├── src/
│   ├── cms/
│   │   ├── cmsStore.ts     # Hydration-safe CMS state & robots.txt builder
│   │   ├── cmsTypes.ts     # TypeScript schemas for CMS entities
│   │   └── spaark.cms.json # Single source of truth for pages, SEO, services, projects, blog, FAQs, ALTs & redirects
│   ├── components/
│   │   ├── motion/         # GSAP & IntersectionObserver animation primitives
│   │   ├── pages/          # ServiceDetailPage, CaseStudyPage, BlogListPage, BlogPostPage, FaqPage, StudioCmsPage, NotFoundPage
│   │   ├── seo/            # Client-side metadata & JSON-LD manager (SeoHead)
│   │   └── ...             # Header, Hero, ServicesSection, WorkSection, AboutSection, TestimonialsSection, ContactSection, ReactiveFooter
│   ├── data/               # Typed re-export of CMS portfolio projects
│   ├── seo/
│   │   └── siteConfig.ts   # Route resolution, canonicals & dynamic JSON-LD builders
│   ├── App.tsx             # Route switcher & scroll navigation
│   ├── entry-server.tsx    # SSR renderToString entry used at build time
│   └── main.tsx            # Client mount / hydrateRoot entry
├── .env.example            # Optional environment variable template (zero secrets)
├── vercel.json             # Clean URLs & 301 redirects for Vercel
└── vite.config.ts          # Vite bundler + preview 301/404 middleware
```

## Installation & Local Development

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` for hot-reloaded development.

## Production Build & Static Prerendering (SSG)

```bash
npm run lint
npm run build
npm run preview
```

`npm run build` runs:
1. `tsc -b` (TypeScript type check)
2. `vite build` (optimized client bundle in `dist/`)
3. `node scripts/prerender.mjs` (static HTML rendering for `/`, `/services/*`, `/work/*`, `/blog`, `/blog/*`, `/faq`, `/studio-cms`, `/404`, plus fresh `sitemap.xml` and `robots.txt` in `dist/` and `public/`)

## Environment Variables

Copy `.env.example` to `.env` if overriding defaults locally or in your hosting dashboard:

- `VITE_SITE_URL` — Canonical site origin used in `<link rel="canonical">`, Open Graph, JSON-LD, `sitemap.xml`, and `robots.txt` (default: `https://spaarkin.vercel.app`).

No API keys, passwords, or private tokens are required or stored in the repository. Contact inquiries open WhatsApp directly with the formatted brief.

## Owner Content & SEO Management (CMS)

Owners can edit content without developer code changes in two ways:

### Option A — Visual Owner Studio (`/studio-cms`)
1. Visit `/studio-cms` (`noindex, nofollow`) in your browser.
2. Edit Page Meta (`metaTitle`, `metaDescription`, `canonicalPath`, `robots` index/noindex), Image ALT texts, Services (add new services, edit pricing/processes/FAQs), Portfolio Projects, Blog Articles, General FAQs, and `robots.txt`.
3. Preview changes live in your browser, then click **Export `spaark.cms.json`**.
4. Upload/commit the exported file to `src/cms/spaark.cms.json` in your GitHub repository (via GitHub Web UI or git).

### Option B — Direct JSON Editing (`src/cms/spaark.cms.json`)
Edit `src/cms/spaark.cms.json` directly:
- **Add a Service Page:** Append a new object to `"services"` with a unique `"slug"` and `"path": "/services/<slug>"`.
- **Add a Portfolio Project:** Append a new object to `"projects"` and place the `.mp4` under `public/work/`.
- **Publish a Blog Article:** Add an entry to `"blogs"` with `"path": "/blog/<slug>"` and Q&A `"sections"`.
- **Manage FAQs, Redirects, ALTs & Robots:** Edit `"generalFaqs"`, `"redirects"`, `"mediaAlts"`, and `"robots"`.

Every push to `main` automatically rebuilds static HTML pages, `sitemap.xml`, `robots.txt`, and dynamic JSON-LD (`Organization`, `ProfessionalService`, `WebSite`, `Person`, `Service`, `VideoObject`, `Article`/`BlogPosting`, `BreadcrumbList`, and `FAQPage`).

## Hosting & Ownership

Connect this repository (`main` branch) to your own Vercel or Netlify account with:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

No personal developer accounts or third-party CMS logins are required.
