import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const REDIRECT_MAP: Record<string, string> = {
  '/video-editing': '/services/video-editing',
  '/motion-graphics': '/services/motion-graphics',
  '/content-design': '/services/content-design',
  '/shoot-and-production': '/services/shoot-and-production',
  '/reels': '/services/video-editing',
  '/faqs': '/faq',
};

const KNOWN_PATHS = new Set([
  '/',
  '/services/video-editing',
  '/services/motion-graphics',
  '/services/content-design',
  '/services/shoot-and-production',
  '/work/beep-reel-01',
  '/work/beep-reel-02',
  '/work/mateya-intro',
  '/work/pizza-commercial-cut',
  '/work/saas-motion-explainer',
  '/faq',
]);

function normalizePath(url: string): string {
  const clean = url.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean || '/';
}

function spaarkSeoRoutingPlugin(): Plugin {
  return {
    name: 'spaark-seo-routing',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const pathname = normalizePath(req.url);
        const target = REDIRECT_MAP[pathname];
        if (target) {
          res.statusCode = 301;
          res.setHeader('Location', target);
          res.end();
          return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || req.method !== 'GET') return next();
        const pathname = normalizePath(req.url);

        // Serve redirects with HTTP 301
        const redirectTarget = REDIRECT_MAP[pathname];
        if (redirectTarget) {
          res.statusCode = 301;
          res.setHeader('Location', redirectTarget);
          res.end();
          return;
        }

        // Let static asset files (css, js, mp4, png, woff2, xml, txt, svg) pass through
        if (path.extname(pathname)) {
          return next();
        }

        const distDir = path.resolve(process.cwd(), 'dist');

        if (KNOWN_PATHS.has(pathname)) {
          const htmlFile =
            pathname === '/'
              ? path.join(distDir, 'index.html')
              : path.join(distDir, pathname.replace(/^\/+/, ''), 'index.html');
          if (fs.existsSync(htmlFile)) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(fs.readFileSync(htmlFile, 'utf-8'));
            return;
          }
        }

        // Unmatched page route -> serve custom 404.html with real HTTP 404 status code
        const notFoundFile = path.join(distDir, '404.html');
        if (fs.existsSync(notFoundFile)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(notFoundFile, 'utf-8'));
          return;
        }

        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), spaarkSeoRoutingPlugin()],
});
