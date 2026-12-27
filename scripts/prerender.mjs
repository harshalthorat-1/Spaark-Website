import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const publicDir = path.resolve(rootDir, 'public');

async function prerender() {
  const templateHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

  const vite = await createServer({
    root: rootDir,
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const { renderRoute } = await vite.ssrLoadModule('/src/entry-server.tsx');
    const { DEFAULT_CMS_DATA, buildRobotsTxt } = await vite.ssrLoadModule('/src/cms/cmsStore.ts');
    const { SITE_URL, getAllIndexablePaths } = await vite.ssrLoadModule('/src/seo/siteConfig.ts');

    const indexable = getAllIndexablePaths(DEFAULT_CMS_DATA);
    const routesToRender = [...indexable, '/studio-cms', '/404'];

    for (const routePath of routesToRender) {
      const { appHtml, headTags } = renderRoute(routePath);

      let pageHtml = templateHtml
        .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
        .replace(/\s*<meta\s+name="description"[\s\S]*?\/>/i, '')
        .replace(/\s*<meta\s+property="og:title"[\s\S]*?\/>/i, '')
        .replace(/\s*<meta\s+property="og:description"[\s\S]*?\/>/i, '')
        .replace(/\s*<meta\s+property="og:type"[\s\S]*?\/>/i, '')
        .replace('</head>', `    ${headTags}\n  </head>`)
        .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

      if (routePath === '/') {
        fs.writeFileSync(path.join(distDir, 'index.html'), pageHtml, 'utf-8');
      } else if (routePath === '/404') {
        fs.writeFileSync(path.join(distDir, '404.html'), pageHtml, 'utf-8');
      } else {
        const subDir = path.join(distDir, routePath.replace(/^\/+/, ''));
        fs.mkdirSync(subDir, { recursive: true });
        fs.writeFileSync(path.join(subDir, 'index.html'), pageHtml, 'utf-8');
      }
    }

    // Generate XML Sitemap from centralized CMS registry
    const today = new Date().toISOString().split('T')[0];
    const urlEntries = indexable
      .map((p) => {
        const loc = `${SITE_URL}${p === '/' ? '/' : p}`;
        const priority = p === '/' ? '1.0' : p.startsWith('/services/') ? '0.9' : '0.8';
        return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
      })
      .join('\n');

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');

    // Generate configurable robots.txt directly from CMS settings
    const robotsTxt = buildRobotsTxt(DEFAULT_CMS_DATA, SITE_URL);
    fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');

    console.log(
      `[prerender] Generated ${routesToRender.length} static HTML pages, sitemap.xml, and robots.txt`
    );
  } finally {
    await vite.close();
  }
}

prerender().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
